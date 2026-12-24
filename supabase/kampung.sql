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
alter table kampung.warga add column if not exists username text;
alter table kampung.warga add column if not exists kades boolean not null default false;
alter table kampung.warga add column if not exists sesi text;
alter table kampung.warga add column if not exists username_ganti timestamptz;
create unique index if not exists warga_username on kampung.warga(username);

-- ID awal dibuat dari nama karakter dan 4 angka, lalu bisa diganti pemiliknya
create or replace function kampung.buat_username(p_nama text) returns text language plpgsql volatile set search_path='' as $$
declare d text := left(regexp_replace(lower(coalesce(p_nama,'')),'[^a-z0-9]','','g'),10); v text;
begin
  if length(d)<3 then d := 'warga'; end if;
  for i in 1..40 loop
    v := d||lpad(floor(random()*power(10,4+i/10))::bigint::text,4+i/10,'0');
    if not exists(select 1 from kampung.warga where username=v) then return v; end if;
  end loop;
  return 'w'||substr(replace(gen_random_uuid()::text,'-',''),1,15);
end $$;
do $$ declare r record; begin
  for r in select id,nama from kampung.warga where username is null loop update kampung.warga set username=kampung.buat_username(r.nama) where id=r.id; end loop;
end $$;
alter table kampung.warga alter column username set not null;
do $$ begin
  if not exists(select 1 from pg_constraint where conname='warga_username_bentuk') then alter table kampung.warga add constraint warga_username_bentuk check(username ~ '^[a-z0-9_]{3,16}$'); end if;
end $$;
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

create or replace function public.kampung_hadir(p_ruang text default '') returns void language plpgsql security definer set search_path='' as $$
begin
  update kampung.warga set lihat=now(),ruang=case when coalesce(p_ruang,'') ~ '^[a-z0-9]{8}$' then p_ruang else '' end where id=kampung.saya();
end $$;

create or replace function public.kampung_teman_username(p_username text) returns table(nama text,hubungan text) language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.saya(); w kampung.warga;
begin
  select * into w from kampung.warga x where x.username=lower(btrim(coalesce(p_username,''),' @')) and not exists(select 1 from kampung.blokir b where b.a=x.id and b.b=u);
  if w.id is null then raise exception 'ID itu tidak ditemukan'; end if;
  if w.id=u then raise exception 'itu ID kamu sendiri'; end if;
  return query select w.nama,public.kampung_teman_aksi(w.kode,'tambah');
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

drop function if exists public.kampung_teman_daftar();
create function public.kampung_teman_daftar() returns table(kode text,username text,nama text,baju text,online boolean,ruang text,belum bigint,akhir text,waktu timestamptz) language plpgsql stable security definer set search_path='' as $$
declare u uuid := kampung.saya();
begin
  return query select w.kode,w.username,w.nama,w.baju,w.lihat>now()-interval '150 seconds',case when w.lihat>now()-interval '150 seconds' and w.ruang<>'' then w.ruang end,
    (select count(*) from kampung.pesan p where p.ke=u and p.dari=w.id and not p.dibaca),l.isi,l.dibuat
  from kampung.teman t join kampung.warga w on w.id=case when t.a=u then t.b else t.a end
  left join lateral(select p.isi,p.id,p.dibuat from kampung.pesan p where (p.dari=u and p.ke=w.id) or (p.dari=w.id and p.ke=u) order by p.id desc limit 1) l on true
  where t.jadi and (t.a=u or t.b=u) order by l.id desc nulls last,lower(w.nama) limit 200;
end $$;

-- riwayat chat semua warga (ruang kosong) dan chat ruang teman (kode ruang), disimpan 7 hari
create table if not exists kampung.ramai(
  id bigint generated always as identity primary key,
  dari uuid not null references kampung.warga(id) on delete cascade,
  ruang text not null default '' check(ruang ~ '^([a-z0-9]{8})?$'),
  isi text not null check(char_length(isi) between 1 and 140),
  dibuat timestamptz not null default now());
create index if not exists ramai_ruang on kampung.ramai(ruang,id);
create index if not exists ramai_dari on kampung.ramai(dari,dibuat);
create index if not exists ramai_dibuat on kampung.ramai(dibuat);
alter table kampung.ramai enable row level security;
revoke all on kampung.ramai from public,anon,authenticated;

create or replace function public.kampung_ramai_kirim(p_ruang text,p_isi text) returns bigint language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.saya(); i bigint; r text := coalesce(p_ruang,''); s text := left(btrim(regexp_replace(coalesce(p_isi,''),'[[:cntrl:]]',' ','g')),140);
begin
  if r !~ '^([a-z0-9]{8})?$' then raise exception 'ruangnya tidak dikenal'; end if;
  if s='' then raise exception 'pesannya kosong'; end if;
  if (select count(*) from kampung.ramai x where x.dari=u and x.dibuat>now()-interval '1 minute')>=20 then raise exception 'pelan-pelan, tunggu sebentar'; end if;
  delete from kampung.ramai x where x.dibuat<now()-interval '7 days';
  insert into kampung.ramai(dari,ruang,isi) values(u,r,s) returning id into i; return i;
end $$;


-- profil: umur dan foto hanya terlihat oleh diri sendiri, teman, dan orang yang dikirimi permintaan
create table if not exists kampung.profil(
  id uuid primary key references kampung.warga(id) on delete cascade,
  umur int not null check(umur between 13 and 99),
  foto text check(char_length(foto)<=65000 and foto ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$'),
  ubah timestamptz not null default now());
alter table kampung.profil enable row level security;
revoke all on kampung.profil from public,anon,authenticated;

create or replace function kampung.boleh_lihat(u uuid,v uuid) returns boolean language sql stable security definer set search_path='' as $$
select u=v or exists(select 1 from kampung.teman t where (t.a=v and t.b=u) or (t.a=u and t.b=v and t.jadi)) $$;

create or replace function public.kampung_foto(p_kode text[]) returns table(kode text,foto text) language plpgsql stable security definer set search_path='' as $$
declare u uuid := kampung.saya();
begin
  return query select w.kode,p.foto from kampung.warga w join kampung.profil p on p.id=w.id where w.kode=any(p_kode[1:40]) and p.foto is not null and kampung.boleh_lihat(u,w.id);
end $$;
-- nama karakter: huruf dan spasi saja. Nama resmi kampung hanya untuk Kepala Desa. Kosong berarti tidak boleh
create or replace function kampung.nama_sah(p_nama text,p_kades boolean) returns text language plpgsql immutable set search_path='' as $$
declare n text := btrim(left(btrim(regexp_replace(regexp_replace(coalesce(p_nama,''),'[^[:alpha:] ]','','g'),' +',' ','g')),16)); r text := replace(n,' ','');
begin
if r='' or r ~* '(anj[ie]ng|bangsat|kontol|memek|ngentot|jancok|babi|tolol|goblok|fuck|bitch)' or (not p_kades and r ~* '(kades|kepaladesa|kepalakampung|admin|noorpyz)') then return ''; end if;
return n;
end $$;

create or replace function public.kampung_daftar(p_nama text,p_jk text,p_baju text) returns text language plpgsql security definer set search_path='' as $$
declare u uuid := auth.uid(); n text; k text;
begin
if u is null then raise exception 'masuk dulu dengan Google' using errcode='28000'; end if;
n := coalesce(nullif(kampung.nama_sah(p_nama,exists(select 1 from kampung.warga w where w.id=u and w.kades)),''),'Warga');
insert into kampung.warga as w(id,username,nama,jk,baju) values(u,kampung.buat_username(n),n,case when p_jk='cewe' then 'cewe' else 'cowo' end,case when lower(p_baju) ~ '^#[0-9a-f]{6}$' then lower(p_baju) else '#1450d2' end)
on conflict(id) do update set nama=case when excluded.nama='Warga' then w.nama else excluded.nama end,jk=excluded.jk,baju=excluded.baju,lihat=now() returning w.kode into k;
return k;
end $$;

create or replace function public.kampung_username(p_baru text default null) returns text language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.saya(); v text := lower(btrim(coalesce(p_baru,''),' @')); w kampung.warga;
begin
select * into w from kampung.warga where id=u for update;
if p_baru is null or v=w.username then return w.username; end if;
if v !~ '^[a-z0-9_]{3,16}$' then raise exception 'username harus 3 sampai 16 huruf, angka, atau garis bawah'; end if;
if v ~ '(anj[ie]ng|bangsat|kontol|memek|ngentot|jancok|tolol|goblok|fuck|bitch)' then raise exception 'username itu tidak bisa dipakai'; end if;
if not w.kades then
if v ~ '(kades|kepaladesa|kepalakampung|admin|noorpyz|sosmed)' then raise exception 'username itu khusus pengurus kampung, coba yang lain'; end if;
if w.username_ganti>now()-interval '1 day' then raise exception 'username hanya bisa diganti sekali sehari'; end if;
end if;
update kampung.warga set username=v,username_ganti=now() where id=u; return v;
exception when unique_violation then raise exception 'username itu sudah dipakai orang lain';
end $$;

drop function if exists public.kampung_list(text,int);
create function public.kampung_list(p_cari text default '',p_lewat int default 0)
returns table(kode text,username text,nama text,jk text,baju text,saya boolean,online boolean,hubungan text,ruang text,total bigint,kades boolean) language plpgsql stable security definer set search_path='' as $$
declare u uuid := kampung.saya(); c text := lower(left(btrim(coalesce(p_cari,''),' @'),16));
begin
return query
with d as(
select w.kode k,w.username us,w.nama n,w.jk j,w.baju bj,w.id=u s,w.lihat>now()-interval '150 seconds' o,w.ruang r,w.kades kd,
case when bl.a is not null then 'blokir' when t.a is null then '' when t.jadi then 'teman' when t.a=u then 'terkirim' else 'masuk' end h
from kampung.warga w
left join kampung.teman t on (t.a=u and t.b=w.id) or (t.b=u and t.a=w.id)
left join kampung.blokir bl on bl.a=u and bl.b=w.id
where not exists(select 1 from kampung.blokir x where x.a=w.id and x.b=u) and (c='' or position(c in lower(w.nama))>0 or position(c in w.username)>0))
select d.k,d.us,d.n,d.j,d.bj,d.s,d.o,d.h,case when d.h='teman' and d.o and d.r<>'' then d.r end,count(*) over(),d.kd
from d order by d.s desc,(d.h='masuk') desc,(d.h='teman') desc,d.kd desc,d.o desc,lower(d.n),d.k limit 30 offset greatest(0,least(coalesce(p_lewat,0),5000));
end $$;

-- kapan terakhir online, untuk daftar warga
create or replace function public.kampung_terakhir(p_kode text[]) returns table(kode text,lihat timestamptz) language plpgsql stable security definer set search_path='' as $$
declare u uuid := kampung.saya();
begin
return query select w.kode,w.lihat from kampung.warga w where w.kode=any(p_kode[1:40]) and not exists(select 1 from kampung.blokir x where x.a=w.id and x.b=u);
end $$;
revoke all on function public.kampung_terakhir(text[]) from public,anon;
grant execute on function public.kampung_terakhir(text[]) to authenticated;

drop function if exists public.kampung_ramai_baca(text);
create function public.kampung_ramai_baca(p_ruang text default '') returns table(id bigint,kode text,saya boolean,nama text,isi text,waktu timestamptz,kades boolean) language plpgsql stable security definer set search_path='' as $$
declare u uuid := kampung.saya();
begin
return query select q.id,w.kode,q.dari=u,w.nama,q.isi,q.dibuat,w.kades from(
select * from kampung.ramai x where x.ruang=coalesce(p_ruang,'') and x.dibuat>now()-interval '7 days'
and not exists(select 1 from kampung.blokir b where (b.a=u and b.b=x.dari) or (b.a=x.dari and b.b=u))
order by x.id desc limit 60) q join kampung.warga w on w.id=q.dari order by q.id;
end $$;

drop function if exists public.kampung_profil(text);
create function public.kampung_profil(p_kode text default null) returns table(kode text,username text,nama text,jk text,baju text,umur int,foto text,boleh boolean,online boolean,hubungan text,sejak timestamptz,kades boolean) language plpgsql stable security definer set search_path='' as $$
declare u uuid := kampung.saya();
begin
return query select w.kode,w.username,w.nama,w.jk,w.baju,case when l.b then p.umur end,case when l.b then p.foto end,l.b,w.lihat>now()-interval '150 seconds',
case when w.id=u then '' when bl.a is not null then 'blokir' when t.a is null then '' when t.jadi then 'teman' when t.a=u then 'terkirim' else 'masuk' end,w.dibuat,w.kades
from kampung.warga w cross join lateral(select kampung.boleh_lihat(u,w.id) b) l
left join kampung.profil p on p.id=w.id
left join kampung.teman t on (t.a=u and t.b=w.id) or (t.b=u and t.a=w.id)
left join kampung.blokir bl on bl.a=u and bl.b=w.id
where case when p_kode is null then w.id=u else w.kode=p_kode end and not exists(select 1 from kampung.blokir x where x.a=w.id and x.b=u);
end $$;

drop function if exists public.kampung_profil_simpan(text,int,text);
drop function if exists public.kampung_profil_simpan(text,int,text,text);
create function public.kampung_profil_simpan(p_username text,p_umur int,p_foto text default null,p_nama text default null) returns text language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.saya(); v text; n text;
begin
if p_umur is null or p_umur<13 then raise exception 'Kampung SOSMED untuk umur 13 tahun ke atas'; end if;
if p_umur>99 then raise exception 'umurnya tidak masuk akal'; end if;
if p_foto<>'' and (char_length(p_foto)>65000 or p_foto !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$') then raise exception 'foto itu tidak bisa dipakai'; end if;
if exists(select 1 from kampung.profil p where p.id=u and p.ubah>now()-interval '3 seconds') then raise exception 'pelan-pelan, tunggu sebentar'; end if;
if p_nama is not null then
n := kampung.nama_sah(p_nama,(select w.kades from kampung.warga w where w.id=u));
if n='' then raise exception 'nama itu tidak bisa dipakai, coba yang lain'; end if;
update kampung.warga set nama=n where id=u;
end if;
v := public.kampung_username(coalesce(p_username,''));
insert into kampung.profil as p(id,umur,foto) values(u,p_umur,nullif(p_foto,''))
on conflict(id) do update set umur=excluded.umur,foto=case when p_foto is null then p.foto else excluded.foto end,ubah=now();
return v;
end $$;

-- nomor sesi Kepala Desa yang sedang bermain, supaya gelarnya tidak bisa ditiru pemain lain
create or replace function public.kampung_pimpin(p_sesi text default null) returns text[] language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.saya();
begin
if p_sesi ~ '^[a-z0-9]{9}$' then update kampung.warga w set sesi=p_sesi,lihat=now() where w.id=u and w.kades; end if;
return coalesce((select array_agg(w.sesi) from kampung.warga w where w.kades and w.sesi is not null and w.lihat>now()-interval '150 seconds'),'{}');
end $$;
revoke all on function public.kampung_pimpin(text),public.kampung_profil(text),public.kampung_profil_simpan(text,int,text,text),public.kampung_foto(text[]) from public,anon;
grant execute on function public.kampung_pimpin(text),public.kampung_profil(text),public.kampung_profil_simpan(text,int,text,text),public.kampung_foto(text[]) to authenticated;

-- dana kampung: kas bersama dari hasil sawit, dipakai Kepala Desa untuk pembangunan dan bansos
create table if not exists kampung.dana(id int primary key default 1 check(id=1),saldo bigint not null default 0 check(saldo>=0),masuk bigint not null default 0);
insert into kampung.dana(id) values(1) on conflict do nothing;
create table if not exists kampung.dana_catat(id bigint generated always as identity primary key,oleh uuid references kampung.warga(id) on delete set null,jenis text not null,ket text not null default '',jumlah bigint not null,dibuat timestamptz not null default now());
create index if not exists dana_catat_oleh on kampung.dana_catat(oleh,dibuat);
create table if not exists kampung.proyek(kode text primary key,dibuat timestamptz not null default now());
create table if not exists kampung.bansos(id bigint generated always as identity primary key,jumlah int not null,sisa int not null check(sisa>=0),tutup boolean not null default false,dibuat timestamptz not null default now());
create table if not exists kampung.bansos_ambil(bansos bigint not null references kampung.bansos(id) on delete cascade,warga uuid not null references kampung.warga(id) on delete cascade,primary key(bansos,warga));
create index if not exists bansos_ambil_warga on kampung.bansos_ambil(warga);
alter table kampung.dana enable row level security;
alter table kampung.dana_catat enable row level security;
alter table kampung.proyek enable row level security;
alter table kampung.bansos enable row level security;
alter table kampung.bansos_ambil enable row level security;
revoke all on kampung.dana,kampung.dana_catat,kampung.proyek,kampung.bansos,kampung.bansos_ambil from public,anon,authenticated;

create or replace function kampung.dana_isi(u uuid) returns jsonb language sql volatile security definer set search_path='' as $$
select jsonb_build_object('saldo',d.saldo,'masuk',d.masuk,'panen',300000,'kades',(select w.kades from kampung.warga w where w.id=u),
'proyek',(select coalesce(jsonb_agg(p.kode order by p.dibuat),'[]') from kampung.proyek p),
'bansos',(select jsonb_build_object('jumlah',b.jumlah,'sisa',b.sisa,'sudah',exists(select 1 from kampung.bansos_ambil a where a.bansos=b.id and a.warga=u)) from kampung.bansos b where not b.tutup order by b.id desc limit 1),
'catatan',(select coalesce(jsonb_agg(jsonb_build_object('jenis',c.jenis,'ket',c.ket,'jumlah',c.jumlah,'waktu',c.dibuat,'nama',c.nama) order by c.id desc),'[]') from (select k.*,w.nama from kampung.dana_catat k left join kampung.warga w on w.id=k.oleh order by k.id desc limit 12) c))
from kampung.dana d where d.id=1 $$;

create or replace function kampung.pastikan_kades() returns uuid language plpgsql stable security definer set search_path='' as $$
declare u uuid := kampung.saya();
begin
if not exists(select 1 from kampung.warga w where w.id=u and w.kades) then raise exception 'hanya Kepala Desa yang bisa melakukan ini'; end if;
return u;
end $$;

create or replace function public.kampung_dana() returns jsonb language plpgsql volatile security definer set search_path='' as $$
begin return kampung.dana_isi(kampung.saya()); end $$;

create or replace function public.kampung_dana_setor() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.saya(); n int := 300000;
begin
perform 1 from kampung.dana where id=1 for update;
if exists(select 1 from kampung.dana_catat c where c.oleh=u and c.jenis='panen' and c.dibuat>now()-interval '3 minutes') then raise exception 'panen ini terlalu cepat, jadi belum masuk Dana Kampung'; end if;
if (select count(*) from kampung.dana_catat c where c.oleh=u and c.jenis='panen' and c.dibuat>now()-interval '1 day')>=20 then raise exception 'setoran panenmu hari ini sudah penuh'; end if;
update kampung.dana set saldo=saldo+n,masuk=masuk+n where id=1;
insert into kampung.dana_catat(oleh,jenis,jumlah) values(u,'panen',n);
return jsonb_build_object('jumlah',n,'dana',kampung.dana_isi(u));
end $$;

create or replace function public.kampung_proyek_bangun(p_kode text) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.pastikan_kades(); h bigint := case p_kode when 'jalan' then 1500000 when 'lampu' then 2000000 when 'air' then 2500000 when 'bermain' then 3000000 end; s bigint;
begin
if h is null then raise exception 'pembangunan itu tidak dikenal'; end if;
select saldo into s from kampung.dana where id=1 for update;
if exists(select 1 from kampung.proyek where kode=p_kode) then raise exception 'itu sudah dibangun'; end if;
if s<h then raise exception 'Dana Kampung belum cukup'; end if;
update kampung.dana set saldo=saldo-h where id=1;
insert into kampung.proyek(kode) values(p_kode);
insert into kampung.dana_catat(oleh,jenis,ket,jumlah) values(u,'proyek',p_kode,-h);
return kampung.dana_isi(u);
end $$;

create or replace function public.kampung_bansos_buka(p_jumlah int,p_orang int) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.pastikan_kades(); h bigint; s bigint;
begin
if p_jumlah is null or p_orang is null or p_jumlah not between 10000 and 500000 or p_orang not between 1 and 100 then raise exception 'jumlah bansosnya tidak sesuai'; end if;
h := p_jumlah::bigint*p_orang;
select saldo into s from kampung.dana where id=1 for update;
if exists(select 1 from kampung.bansos where not tutup) then raise exception 'masih ada bansos yang dibuka'; end if;
if s<h then raise exception 'Dana Kampung belum cukup'; end if;
update kampung.dana set saldo=saldo-h where id=1;
insert into kampung.bansos(jumlah,sisa) values(p_jumlah,p_orang);
insert into kampung.dana_catat(oleh,jenis,jumlah) values(u,'bansos',-h);
return kampung.dana_isi(u);
end $$;

create or replace function public.kampung_bansos_tutup() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.pastikan_kades(); b kampung.bansos; k bigint;
begin
perform 1 from kampung.dana where id=1 for update;
select * into b from kampung.bansos where not tutup order by id desc limit 1 for update;
if b.id is null then raise exception 'tidak ada bansos yang dibuka'; end if;
k := b.jumlah::bigint*b.sisa;
update kampung.bansos set tutup=true where id=b.id;
if k>0 then
update kampung.dana set saldo=saldo+k where id=1;
insert into kampung.dana_catat(oleh,jenis,jumlah) values(u,'kembali',k);
end if;
return kampung.dana_isi(u);
end $$;

create or replace function public.kampung_bansos_ambil() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid := kampung.saya(); b kampung.bansos;
begin
select * into b from kampung.bansos where not tutup order by id desc limit 1 for update;
if b.id is null then raise exception 'belum ada bansos yang dibuka'; end if;
if exists(select 1 from kampung.bansos_ambil where bansos=b.id and warga=u) then raise exception 'bansos ini sudah kamu ambil'; end if;
if b.sisa<1 then raise exception 'bansosnya sudah habis'; end if;
update kampung.bansos set sisa=sisa-1 where id=b.id;
insert into kampung.bansos_ambil(bansos,warga) values(b.id,u);
return jsonb_build_object('jumlah',b.jumlah,'dana',kampung.dana_isi(u));
end $$;

revoke all on function kampung.dana_isi(uuid),kampung.pastikan_kades(),public.kampung_dana(),public.kampung_dana_setor(),public.kampung_proyek_bangun(text),public.kampung_bansos_buka(int,int),public.kampung_bansos_tutup(),public.kampung_bansos_ambil() from public,anon,authenticated;
grant execute on function public.kampung_dana(),public.kampung_dana_setor(),public.kampung_proyek_bangun(text),public.kampung_bansos_buka(int,int),public.kampung_bansos_tutup(),public.kampung_bansos_ambil() to authenticated;

revoke all on all functions in schema kampung from public,anon,authenticated;
revoke all on function public.kampung_daftar(text,text,text),public.kampung_hadir(text),public.kampung_list(text,int),public.kampung_teman_aksi(text,text),public.kampung_keluar(),public.kampung_pesan_kirim(text,text),public.kampung_pesan_baca(text,bigint),public.kampung_teman_daftar(),public.kampung_username(text),public.kampung_teman_username(text),public.kampung_ramai_kirim(text,text),public.kampung_ramai_baca(text) from public,anon;
grant execute on function public.kampung_daftar(text,text,text),public.kampung_hadir(text),public.kampung_list(text,int),public.kampung_teman_aksi(text,text),public.kampung_keluar(),public.kampung_pesan_kirim(text,text),public.kampung_pesan_baca(text,bigint),public.kampung_teman_daftar(),public.kampung_username(text),public.kampung_teman_username(text),public.kampung_ramai_kirim(text,text),public.kampung_ramai_baca(text) to authenticated;
notify pgrst,'reload schema';
