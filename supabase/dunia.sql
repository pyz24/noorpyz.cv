-- Satu kampung untuk semua pemain, tanpa dibagi ruang.
-- Tiap HP menitipkan posisinya lalu mengambil yang berubah dalam satu panggilan, jadi tidak memakai jatah pesan Realtime.
-- Tabelnya sementara (unlogged): tidak ada riwayat posisi yang disimpan.
create unlogged table if not exists kampung.dunia(
  sesi text primary key check(sesi ~ '^[a-z0-9]{9}$'),
  warga uuid not null,
  p jsonb, x real, z real, h jsonb,
  t timestamptz not null default clock_timestamp(),
  hv timestamptz not null default clock_timestamp(),
  lihat timestamptz not null default clock_timestamp()) with (fillfactor=40);
create unlogged table if not exists kampung.dunia_kabar(
  no bigint generated always as identity primary key,
  dari text not null, warga uuid not null, ke text, jauh boolean not null, x real, z real, isi jsonb not null,
  t timestamptz not null default clock_timestamp());
create index if not exists dunia_kabar_t on kampung.dunia_kabar(t);
alter table kampung.dunia enable row level security;
alter table kampung.dunia_kabar enable row level security;
revoke all on kampung.dunia,kampung.dunia_kabar from public,anon,authenticated;

-- p_id sesi, p_p posisi [x,z,...] (kosong = tidak bergerak), p_h data diri, p_k kabar yang dikirim,
-- p_s waktu ambil terakhir, p_j waktu ambil terakhir untuk yang jauh (kosong = lewati yang jauh)
create or replace function public.kampung_dunia(p_id text,p_p jsonb default null,p_h jsonb default null,p_k jsonb default null,p_s double precision default 0,p_j double precision default null,p_pergi boolean default false) returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare u uuid := kampung.saya(); n timestamptz := clock_timestamp(); s timestamptz := to_timestamp(greatest(coalesce(p_s,0),0)-0.4); j timestamptz := to_timestamp(greatest(coalesce(p_j,0),0)-0.4); a kampung.dunia; k jsonb; w jsonb; e jsonb; o jsonb; tt text; kk text;
begin
  if p_id is null or p_id !~ '^[a-z0-9]{9}$' then raise exception 'sesinya tidak dikenal'; end if;
  if p_pergi then delete from kampung.dunia d where d.sesi=p_id and d.warga=u; return '{}'::jsonb; end if;
  if p_p is not null and (jsonb_typeof(p_p)<>'object' or length(p_p::text)>300 or jsonb_typeof(p_p->'p')<>'array' or jsonb_typeof(p_p->'p'->0)<>'number' or jsonb_typeof(p_p->'p'->1)<>'number' or abs((p_p->'p'->>0)::numeric)>400 or abs((p_p->'p'->>1)::numeric)>400) then raise exception 'posisinya tidak sah'; end if;
  if p_h is not null and (jsonb_typeof(p_h)<>'object' or length(p_h::text)>2500) then raise exception 'datanya tidak sah'; end if;
  select * into a from kampung.dunia d where d.sesi=p_id;
  if found and a.warga<>u then raise exception 'sesinya dipakai orang lain'; end if;
  if p_p is not null or p_h is not null then
    if a.sesi is null and (select count(*) from kampung.dunia d where d.warga=u and d.lihat>n-interval '25 seconds')>=4 then raise exception 'terlalu banyak perangkat'; end if;
    insert into kampung.dunia as d(sesi,warga,p,x,z,h,t,hv,lihat) values(p_id,u,p_p,(p_p->'p'->>0)::real,(p_p->'p'->>1)::real,p_h,n,n,n)
    on conflict(sesi) do update set p=coalesce(excluded.p,d.p),x=coalesce(excluded.x,d.x),z=coalesce(excluded.z,d.z),h=coalesce(excluded.h,d.h),t=case when p_p is null then d.t else n end,hv=case when p_h is null then d.hv else n end,lihat=n where d.warga=u returning * into a;
  elsif a.sesi is not null and a.lihat<n-interval '8 seconds' then
    update kampung.dunia d set lihat=n where d.sesi=p_id;
  end if;
  if p_k is not null and jsonb_typeof(p_k)='array' and jsonb_array_length(p_k)>0 then
    if (select count(*) from kampung.dunia_kabar b where b.warga=u and b.t>n-interval '10 seconds')<50 then
      for k in select value from jsonb_array_elements(p_k) limit 8 loop
        tt := k->>'t'; kk := k->>'ke';
        continue when jsonb_typeof(k)<>'object' or tt is null or length(tt)>4 or length(k::text)>9500 or (kk is null and length(k::text)>2500);
        insert into kampung.dunia_kabar(dari,warga,ke,jauh,x,z,isi) values(p_id,u,case when kk ~ '^[a-z0-9]{9}$' then case when tt in('vd','l','u','sly','ajy','nkd','sl','z','y','b','aj','sjm') then kk end end,tt in('c','ld','la','lk','mp'),a.x,a.z,k-'i');
      end loop;
    end if;
  end if;
  if a.h is not null then
    select jsonb_agg(jsonb_build_array(q.sesi,q.p,round(extract(epoch from n-q.t)::numeric,2),q.h)) into w from(
      select d.sesi,d.p,d.t,case when d.hv>case when d.dk then s else j end then d.h end h from(
        select c.*,(c.x-a.x)*(c.x-a.x)+(c.z-a.z)*(c.z-a.z)<3600 dk from kampung.dunia c where c.sesi<>p_id and c.lihat>n-interval '25 seconds' and c.h is not null and c.p is not null) d
      where case when d.dk then d.t>s or d.hv>s else p_j is not null and (d.t>j or d.hv>j) end order by d.dk desc,d.t desc limit 160) q;
    if p_j is not null then select jsonb_agg(c.sesi) into o from kampung.dunia c where c.sesi<>p_id and c.lihat>n-interval '25 seconds' and c.h is not null and c.p is not null; o := coalesce(o,'[]'::jsonb); end if;
  end if;
  if p_s>0 then
    select jsonb_agg(jsonb_build_array(q.no,q.dari,q.isi) order by q.no) into e from(
      select b.no,b.dari,b.isi from kampung.dunia_kabar b where b.t>s and b.dari<>p_id and (b.ke is null or b.ke=p_id) and (b.jauh or b.ke is not null or (b.x-a.x)*(b.x-a.x)+(b.z-a.z)*(b.z-a.z)<4900) order by b.no desc limit 120) q;
  end if;
  if random()<0.02 then
    delete from kampung.dunia_kabar b where b.t<n-interval '20 seconds';
    delete from kampung.dunia d where d.lihat<n-interval '60 seconds';
  end if;
  return jsonb_strip_nulls(jsonb_build_object('s',extract(epoch from n),'w',w,'e',e,'o',o));
end $$;
revoke all on function public.kampung_dunia(text,jsonb,jsonb,jsonb,double precision,double precision,boolean) from public,anon;
grant execute on function public.kampung_dunia(text,jsonb,jsonb,jsonb,double precision,double precision,boolean) to authenticated;
notify pgrst,'reload schema';
