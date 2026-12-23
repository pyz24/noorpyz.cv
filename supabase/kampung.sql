-- Kampung Noorpyz: daftar warga, teman, dan chat pribadi. Hanya menambah, tidak menyentuh tabel lain.
create schema if not exists kampung;
revoke all on schema kampung from public, anon, authenticated;
create table if not exists kampung.warga(
  id uuid primary key references auth.users(id) on delete cascade,
  kode text not null unique default substr(replace(gen_random_uuid()::text,'-',''),1,12),
  nama text not null check(char_length(nama) between 1 and 16),
  jk text not null check(jk in('cowo','cewe')),
  baju text not null check(baju ~ '^#[0-9a-f]{6}$'),
  ruang text not null default '' check(ruang ~ '^([a-z0-9]{8})?$'),
  lihat timestamptz not null default now(),
  dibuat timestamptz not null default now());
create table if not exists kampung.teman(
  a uuid not null references kampung.warga(id) on delete cascade,
  b uuid not null references kampung.warga(id) on delete cascade,
  jadi boolean not null default false,
  dibuat timestamptz not null default now(),
  primary key(a,b), check(a<>b));
create unique index if not exists teman_pasangan on kampung.teman(least(a,b),greatest(a,b));
create index if not exists teman_b on kampung.teman(b);
create table if not exists kampung.blokir(
  a uuid not null references kampung.warga(id) on delete cascade,
  b uuid not null references kampung.warga(id) on delete cascade,
  primary key(a,b), check(a<>b));
create index if not exists blokir_b on kampung.blokir(b);
create table if not exists kampung.pesan(
  id bigint generated always as identity primary key,
  dari uuid not null references kampung.warga(id) on delete cascade,
  ke uuid not null references kampung.warga(id) on delete cascade,
  isi text not null check(char_length(isi) between 1 and 140),
  dibuat timestamptz not null default now(),
  dibaca boolean not null default false);
create index if not exists pesan_dari on kampung.pesan(dari,ke,id);
create index if not exists pesan_ke on kampung.pesan(ke,dibaca);
alter table kampung.warga enable row level security;
alter table kampung.teman enable row level security;
alter table kampung.blokir enable row level security;
alter table kampung.pesan enable row level security;

create or replace function kampung.saya() returns uuid language plpgsql stable security definer set search_path='' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'masuk dulu dengan Google' using errcode='28000'; end if;
  if not exists(select 1 from kampung.warga where id=u) then raise exception 'kamu belum terdaftar'; end if;
  return u;
end $$;

create or replace function public.kampung_daftar(p_nama text,p_jk text,p_baju text) returns text language plpgsql security definer set search_path='' as $$
declare u uuid := auth.uid(); n text; k text;
begin
  if u is null then raise exception 'masuk dulu dengan Google' using errcode='28000'; end if;
  n := left(btrim(regexp_replace(regexp_replace(coalesce(p_nama,''),'[^[:alpha:] ]','','g'),' +',' ','g')),16);
  if btrim(n)='' or replace(n,' ','') ~* '(anj[ie]ng|bangsat|kontol|memek|ngentot|jancok|tolol|goblok|fuck|bitch|kades|kepaladesa|admin|noorpyz)' then n := 'Warga'; end if;
  insert into kampung.warga as w(id,nama,jk,baju) values(u,btrim(n),case when p_jk='cewe' then 'cewe' else 'cowo' end,case when lower(p_baju) ~ '^#[0-9a-f]{6}$' then lower(p_baju) else '#1450d2' end)
  on conflict(id) do update set nama=excluded.nama,jk=excluded.jk,baju=excluded.baju,lihat=now() returning w.kode into k;
  return k;
end $$;

create or replace function public.kampung_hadir(p_ruang text default '') returns void language plpgsql security definer set search_path='' as $$
begin
  update kampung.warga set lihat=now(),ruang=case when coalesce(p_ruang,'') ~ '^[a-z0-9]{8}$' then p_ruang else '' end where id=kampung.saya();
end $$;

create or replace function public.kampung_list(p_cari text default '',p_lewat int default 0)
returns table(kode text,nama text,jk text,baju text,saya boolean,online boolean,hubungan text,ruang text,total bigint) language plpgsql stable security definer set search_path='' as $$
declare u uuid := kampung.saya(); c text := lower(left(btrim(coalesce(p_cari,'')),16));
begin
  return query
  with d as(
    select w.kode k,w.nama n,w.jk j,w.baju bj,w.id=u s,w.lihat>now()-interval '150 seconds' o,w.ruang r,
      case when bl.a is not null then 'blokir' when t.a is null then '' when t.jadi then 'teman' when t.a=u then 'terkirim' else 'masuk' end h
    from kampung.warga w
    left join kampung.teman t on (t.a=u and t.b=w.id) or (t.b=u and t.a=w.id)
    left join kampung.blokir bl on bl.a=u and bl.b=w.id
    where not exists(select 1 from kampung.blokir x where x.a=w.id and x.b=u) and (c='' or position(c in lower(w.nama))>0))
  select d.k,d.n,d.j,d.bj,d.s,d.o,d.h,case when d.h='teman' and d.o and d.r<>'' then d.r end,count(*) over()
  from d order by d.s desc,(d.h='masuk') desc,(d.h='teman') desc,d.o desc,lower(d.n),d.k limit 30 offset greatest(0,least(coalesce(p_lewat,0),5000));
end $$;

create or replace function public.kampung_teman_aksi(p_kode text,p_aksi text) returns text language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.saya(); v uuid; t kampung.teman;
begin
  select w.id into v from kampung.warga w where w.kode=p_kode and w.id<>u and not exists(select 1 from kampung.blokir x where x.a=w.id and x.b=u);
  if v is null then raise exception 'warga itu tidak ditemukan'; end if;
  select * into t from kampung.teman x where (x.a=u and x.b=v) or (x.a=v and x.b=u);
  if p_aksi='tambah' then
    if exists(select 1 from kampung.blokir x where x.a=u and x.b=v) then raise exception 'buka blokirnya dulu'; end if;
    if t.jadi then return 'teman'; end if;
    if t.a=v then update kampung.teman x set jadi=true where x.a=v and x.b=u; return 'teman'; end if;
    if t.a=u then return 'terkirim'; end if;
    if (select count(*) from kampung.teman x where x.a=u and not x.jadi)>=50 then raise exception 'terlalu banyak permintaan yang belum dijawab'; end if;
    insert into kampung.teman(a,b) values(u,v) on conflict do nothing; return 'terkirim';
  elsif p_aksi='terima' then
    if t.a=v and not t.jadi then update kampung.teman x set jadi=true where x.a=v and x.b=u; return 'teman'; end if;
    if t.jadi then return 'teman'; end if;
    raise exception 'permintaannya sudah tidak ada';
  elsif p_aksi='hapus' then
    delete from kampung.teman x where (x.a=u and x.b=v) or (x.a=v and x.b=u);
    delete from kampung.blokir x where x.a=u and x.b=v; return '';
  elsif p_aksi='blokir' then
    delete from kampung.teman x where (x.a=u and x.b=v) or (x.a=v and x.b=u);
    insert into kampung.blokir(a,b) values(u,v) on conflict do nothing; return 'blokir';
  end if;
  raise exception 'aksi tidak dikenal';
end $$;

create or replace function public.kampung_keluar() returns void language plpgsql security definer set search_path='' as $$
begin delete from kampung.warga where id=kampung.saya(); end $$;

-- chat pribadi: hanya antar teman, disimpan paling lama 30 hari
create or replace function kampung.teman_saya(u uuid,p_kode text) returns uuid language plpgsql stable security definer set search_path='' as $$
declare v uuid;
begin
  select w.id into v from kampung.warga w join kampung.teman t on t.jadi and ((t.a=u and t.b=w.id) or (t.b=u and t.a=w.id)) where w.kode=p_kode;
  if v is null then raise exception 'kalian belum berteman'; end if;
  return v;
end $$;

create or replace function public.kampung_pesan_kirim(p_kode text,p_isi text) returns bigint language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.saya(); v uuid := kampung.teman_saya(u,p_kode); i bigint; s text := left(btrim(regexp_replace(coalesce(p_isi,''),'[[:cntrl:]]',' ','g')),140);
begin
  if s='' then raise exception 'pesannya kosong'; end if;
  if (select count(*) from kampung.pesan where dari=u and dibuat>now()-interval '1 minute')>=20 then raise exception 'pelan-pelan, tunggu sebentar'; end if;
  delete from kampung.pesan where (dari=u or ke=u) and dibuat<now()-interval '30 days';
  insert into kampung.pesan(dari,ke,isi) values(u,v,s) returning id into i; return i;
end $$;

create or replace function public.kampung_pesan_baca(p_kode text,p_sesudah bigint default 0) returns table(id bigint,saya boolean,isi text,waktu timestamptz) language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.saya(); v uuid := kampung.teman_saya(u,p_kode);
begin
  update kampung.pesan p set dibaca=true where p.ke=u and p.dari=v and not p.dibaca;
  return query select q.id,q.dari=u,q.isi,q.dibuat from(select * from kampung.pesan p where ((p.dari=u and p.ke=v) or (p.dari=v and p.ke=u)) and p.id>coalesce(p_sesudah,0) and p.dibuat>now()-interval '30 days' order by p.id desc limit 60) q order by q.id;
end $$;

create or replace function public.kampung_teman_daftar() returns table(kode text,nama text,baju text,online boolean,ruang text,belum bigint,akhir text) language plpgsql stable security definer set search_path='' as $$
declare u uuid := kampung.saya();
begin
  return query select w.kode,w.nama,w.baju,w.lihat>now()-interval '150 seconds',case when w.lihat>now()-interval '150 seconds' and w.ruang<>'' then w.ruang end,
    (select count(*) from kampung.pesan p where p.ke=u and p.dari=w.id and not p.dibaca),l.isi
  from kampung.teman t join kampung.warga w on w.id=case when t.a=u then t.b else t.a end
  left join lateral(select p.isi,p.id from kampung.pesan p where (p.dari=u and p.ke=w.id) or (p.dari=w.id and p.ke=u) order by p.id desc limit 1) l on true
  where t.jadi and (t.a=u or t.b=u) order by l.id desc nulls last,lower(w.nama) limit 200;
end $$;

revoke all on all functions in schema kampung from public,anon,authenticated;
revoke all on function public.kampung_daftar(text,text,text),public.kampung_hadir(text),public.kampung_list(text,int),public.kampung_teman_aksi(text,text),public.kampung_keluar(),public.kampung_pesan_kirim(text,text),public.kampung_pesan_baca(text,bigint),public.kampung_teman_daftar() from public,anon;
grant execute on function public.kampung_daftar(text,text,text),public.kampung_hadir(text),public.kampung_list(text,int),public.kampung_teman_aksi(text,text),public.kampung_keluar(),public.kampung_pesan_kirim(text,text),public.kampung_pesan_baca(text,bigint),public.kampung_teman_daftar() to authenticated;
notify pgrst,'reload schema';
