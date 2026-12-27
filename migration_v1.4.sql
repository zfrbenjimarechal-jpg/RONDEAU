-- RONDEAU V1.4 · À exécuter en entier sur une V1.3 déjà installée.
-- Ne crée aucun article, ne réinitialise aucun membre et ne déplace aucun objet Storage.
begin;
set local search_path = pg_catalog, public;
do $$
begin
 if to_regclass('rondeau.members') is null or to_regprocedure('public.rn_write(text,jsonb,bigint)') is null then
   raise exception 'Installez la V1.3 avant la mise à jour.';
 end if;
 if not exists(select from storage.buckets where id='products' and public=false) then
   raise exception 'Le bucket products doit rester privé.';
 end if;
 if not exists(select from rondeau.members where access='owner') then raise exception 'Propriétaire absent.'; end if;
 if not exists(select from rondeau.site where id=true) then raise exception 'Paramètres V1.3 absents.'; end if;
 if not (select relrowsecurity from pg_class where oid='storage.objects'::regclass)
    or (select count(*) from pg_policy where polrelid='storage.objects'::regclass and not polpermissive and
        polname in ('rn_media_filter','rn_media_filter_add','rn_media_filter_update','rn_media_filter_delete'))<>4 then
   raise exception 'Règles de stockage V1.3 absentes ou modifiées. Vérifiez le projet.';
 end if;
end $$;

lock table rondeau.site in access exclusive mode;
alter table rondeau.site add column if not exists variant_schema boolean not null default false;
alter table rondeau.collections
 add column if not exists description text not null default '',
 add column if not exists cover text,
 add column if not exists signature text;
create unique index if not exists rn_edition_key on rondeau.collections(signature) where signature is not null;

-- Les anciennes tailles sont conservées dans public.product_variants comme historique V1.3.
-- À partir de cette migration, toutes les écritures passent par les deux tables privées.
create table if not exists rondeau.colors(
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id),
 name text not null check(length(btrim(name))>0),
 hex text not null check(hex ~ '^#[0-9A-Fa-f]{6}$'),
 images text[] not null default '{}', position integer not null default 0,
 main boolean not null default false, archived boolean not null default false,
 check(not (main and archived))
);
create index if not exists rn_colors_by_article on rondeau.colors(product_id);
create unique index if not exists rn_primary_color on rondeau.colors(product_id) where main;
create unique index if not exists rn_distinct_color on rondeau.colors(product_id,lower(btrim(name))) where not archived;
create table if not exists rondeau.color_stock(
 color_id uuid not null references rondeau.colors(id),
 size text not null, qty integer not null check(qty>=0),
 offered boolean not null default true,
 primary key(color_id,size)
);
alter table rondeau.colors enable row level security;
alter table rondeau.color_stock enable row level security;
revoke all on rondeau.colors,rondeau.color_stock from public,anon,authenticated;

do $$
declare x record; existing uuid;
begin
 if not (select variant_schema from rondeau.site where id=true) then
   if exists(select from public.product_variants v left join public.products p on p.id=v.product_id
             where p.id is null or v.size is null or v.stock is null or v.stock<0)
     then raise exception 'Vérifiez les tailles et quantités V1.3. Aucune conversion partielle.'; end if;
   -- Identifiant stable de la couleur initiale pour rattacher le panier V1.3.
   insert into rondeau.colors(id,product_id,name,hex,images,main)
   select p.id,p.id,coalesce(nullif(trim(p.color),''),'Original'),
     case lower(trim(p.color))
      when 'noir' then '#181818' when 'blanc' then '#FFFFFF' when 'beige' then '#DCCBB1'
      when 'gris' then '#939599' when 'gris chiné' then '#A9A9AA' when 'écru' then '#EDE8DA'
      when 'bleu' then '#275393' when 'bleu marine' then '#172843' when 'marine' then '#172843'
      when 'rouge' then '#BB242D' when 'vert' then '#346147' when 'kaki' then '#777956'
      when 'rose' then '#E4A4BA' when 'bordeaux' then '#742337' when 'marron' then '#74503E'
      when 'orange' then '#E67E35' when 'jaune' then '#FFCD43' when 'violet' then '#795391'
      else case when p.color ~ '^#[0-9A-Fa-f]{6}$' then p.color else '#999999' end end,
     array(select rondeau.path(k) from unnest(p.images) with ordinality u(k,n) where k is not null and length(k)>0 order by n),true
   from public.products p;
   insert into rondeau.color_stock(color_id,size,qty)
   select product_id,size,stock from public.product_variants;
   if exists(select from public.product_variants v where not exists(
       select from rondeau.color_stock s where s.color_id=v.product_id and s.size=v.size and s.qty=v.stock))
     then raise exception 'Échec de la reprise des stocks.'; end if;

   -- Réutiliser une sélection existante du même nom. Conserver en particulier son état de publication.
   for x in select * from (values
     ('games','Jeux & Bières','Des pièces à porter autour d’une table, entre amis et jusqu’à la dernière partie.',1),
     ('basics','T-shirts basiques','Des lignes simples et des couleurs faciles à associer, pour tous les jours.',2)
   ) as t(tag,title,body,pos)
   loop
     select id into existing from rondeau.collections
      where lower(trim(name)) in (lower(x.title),lower('Collection '||x.title))
      order by (lower(trim(name))=lower(x.title)) desc,position,id limit 1;
     if existing is null then
       insert into rondeau.collections(name,description,signature,position,published,featured)
        values(x.title,x.body,x.tag,x.pos,true,true);
     else
       update rondeau.collections set signature=x.tag,description=coalesce(nullif(description,''),x.body)
         where id=existing;
     end if;
   end loop;
   update rondeau.site set variant_schema=true,rev=rev+1 where id=true;
 end if;
end $$;

-- Une couverture n'est publique que sur une collection publiée.
-- Les photos d'une couleur retirée ou d'un brouillon n'ouvrent aucun accès.
create or replace function public.rn_media(k text) returns boolean language sql stable security definer set search_path=''
as $$
 select public.is_admin() or exists(
   select from public.products p join rondeau.colors c on c.product_id=p.id
   where p.active and not p.rn_removed and not c.archived and k=any(c.images)
 ) or exists(select from rondeau.collections where published and cover=k)
   or exists(select from rondeau.site where id=true and k in (prefs->>'logo',prefs->>'banner',prefs->>'banner2'))
$$;

create or replace function rondeau.product_list(internal boolean) returns jsonb language sql stable set search_path=''
as $$
 select coalesce(jsonb_agg(jsonb_build_object(
   'id',p.id,'name',p.name,'category',c.name,'categoryId',c.id,'description',coalesce(p.description,''),
   'price',p.price,'sale',p.rn_sale,'active',p.active,'removed',p.rn_removed,
   'material',p.rn_material,'care',p.rn_care,'fresh',p.rn_new,'created',p.created_at,
   'colors',v.list,'color',v.list->0->>'name','images',v.list->0->'images','stock',v.list->0->'stock'
 ) order by p.created_at desc,p.id),'[]'::jsonb)
 from public.products p join rondeau.categories c on c.id=p.rn_category
 cross join lateral (
   select jsonb_agg(jsonb_build_object('id',col.id,'name',col.name,'hex',col.hex,'main',col.main,'images',col.images,
      'stock',coalesce((select jsonb_object_agg(st.size,st.qty) from rondeau.color_stock st
                        where st.color_id=col.id and st.offered),'{}'::jsonb))
     order by col.main desc,col.position,col.id) as list
   from rondeau.colors col where col.product_id=p.id and not col.archived
 ) v
 where (internal or (p.active and not p.rn_removed)) and v.list is not null
$$;

-- Forme complète de l'inventaire d'une couleur. Une quantité de 0 reste visible en rupture.
-- Une taille désactivée ne supprime pas sa ligne historique.
create or replace function rondeau.write_sizes(cid uuid, sizes jsonb, quantities_only boolean)
returns void language plpgsql set search_path=''
as $$
declare rec record;
begin
 if jsonb_typeof(sizes) is distinct from 'object' then raise exception 'Stocks manquants.'; end if;
 if quantities_only and exists(select from rondeau.color_stock where color_id=cid and offered and not (sizes ? size))
 then raise exception 'Une taille manque dans la modification de stock.'; end if;
 for rec in select * from jsonb_each(sizes) loop
   if btrim(rec.key)='' or length(rec.key)>32 or rec.key in ('__proto__','constructor','prototype')
      or jsonb_typeof(rec.value)<>'number' or rec.value::text !~ '^[0-9]{1,10}$'
      or rec.value::text::numeric>2147483647 then raise exception 'Taille ou quantité invalide.'; end if;
   if quantities_only and not exists(select from rondeau.color_stock where color_id=cid and size=rec.key and offered)
   then raise exception 'Seul un éditeur peut ajouter une taille.'; end if;
   insert into rondeau.color_stock(color_id,size,qty) values(cid,rec.key,rec.value::text::int)
     on conflict(color_id,size) do update set qty=excluded.qty,offered=true
       where rondeau.color_stock.color_id=cid;
 end loop;
 if not quantities_only then
   update rondeau.color_stock set offered=false where color_id=cid and offered and not (sizes ? size);
 end if;
end $$;

-- Le verrou de révision est pris par rn_write avant l'appel. Toute erreur annule la fiche entière.
create or replace function rondeau.write_colors(pid uuid, variants jsonb, quantities_only boolean)
returns void language plpgsql set search_path=''
as $$
declare v jsonb; cid uuid; seen uuid[]:='{}'; pics text[]; k text; label text; pos int:=0;
begin
 if jsonb_typeof(variants) is distinct from 'array' or jsonb_array_length(variants)<1
   then raise exception 'Couleurs manquantes. Rechargez le panneau V1.4.'; end if;
 if not quantities_only then
   if (select count(*) from jsonb_array_elements(variants) x where x->'main'='true'::jsonb)<>1
     then raise exception 'Choisissez une seule couleur principale.'; end if;
   -- Archivage temporaire pour permettre les échanges de noms. Les variantes conservées
   -- retrouvent leur identifiant, les variantes retirées restent en base hors catalogue.
   update rondeau.colors set main=false,archived=true where product_id=pid and not archived;
 end if;
 for v in select * from jsonb_array_elements(variants) loop
   cid:=nullif(v->>'id','')::uuid;
   if cid=any(seen) then raise exception 'Couleur envoyée deux fois.'; end if;
   if cid is not null and not exists(select from rondeau.colors where id=cid and product_id=pid and (not quantities_only or not archived))
      then raise exception 'Cette couleur ne correspond pas à cet article.'; end if;
   if quantities_only then
     if cid is null then raise exception 'Identifiant de couleur requis.'; end if;
   else
     label:=trim(v->>'name');
     if coalesce(label,'')='' or length(label)>160 or coalesce(v->>'hex','') !~ '^#[0-9A-Fa-f]{6}$' or
        jsonb_typeof(v->'images') is distinct from 'array' or jsonb_typeof(v->'main') is distinct from 'boolean'
       then raise exception 'Vérifiez le nom, la pastille et les photos de chaque couleur.'; end if;
     pics:=array(select jsonb_array_elements_text(v->'images'));
     foreach k in array pics loop
       if cid is null or not exists(select from rondeau.colors where id=cid and product_id=pid and k=any(images))
       then perform rondeau.check_media(k); end if;
     end loop;
     if cid is null then
       insert into rondeau.colors(product_id,name,hex,images,position,main)
        values(pid,label,upper(v->>'hex'),pics,pos,(v->>'main')::boolean) returning id into cid;
     else
       update rondeau.colors set name=label,hex=upper(v->>'hex'),images=pics,position=pos,archived=false,
         main=(v->>'main')::boolean where product_id=pid and id=cid;
     end if;
   end if;
   perform rondeau.write_sizes(cid,v->'stock',quantities_only);
   seen:=array_append(seen,cid);
   pos:=pos+1;
 end loop;
 if not quantities_only then
   update public.products p set color=c.name,images=c.images from rondeau.colors c
    where p.id=pid and c.product_id=p.id and c.main and not c.archived;
 end if;
end $$;

create or replace function public.rn_catalogue() returns jsonb language sql stable security definer set search_path=''
as $$
 select jsonb_build_object('version',14,'products',rondeau.product_list(false),'categories',rondeau.groups(),
   'site',s.prefs,'collections',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'featured',c.featured,'description',c.description,'cover',c.cover,'signature',c.signature,
     'items',array(select i from unnest(c.items) i join public.products p on p.id=i where p.active and not p.rn_removed))
     order by c.position,c.name) from rondeau.collections c where published),'[]'),
   'discount',coalesce((select max(percent) from rondeau.promos where enabled and code is null
    and (starts is null or starts<=now()) and (ends is null or ends>now())),0))
 from rondeau.site s
$$;
create or replace function public.rn_admin() returns jsonb language plpgsql stable security definer set search_path=''
as $$
declare r text:=rondeau.my_role();
begin
 if r is null then raise exception 'Accès refusé.' using errcode='42501'; end if;
 return (select jsonb_build_object('version',14,'role',r,'rev',s.rev,'site',s.prefs,'threshold',s.threshold,
   'products',rondeau.product_list(true),'categories',rondeau.groups(),
   'collections',coalesce((select jsonb_agg(c order by c.position,c.name) from rondeau.collections c),'[]'),
   'promos',coalesce((select jsonb_agg(p order by p.name) from rondeau.promos p where r<>'stock'),'[]'),
   'members',coalesce((select jsonb_agg(jsonb_build_object('id',m.uid,'email',u.email,'role',m.access) order by u.email)
      from rondeau.members m join auth.users u on u.id=m.uid where r='owner'),'[]'),
   'events',coalesce((select jsonb_agg(t) from (select e.at,e.action,e.detail,
       case when r='owner' then u.email when e.actor=auth.uid() then 'Vous' else 'Équipe' end as actor
       from rondeau.events e left join auth.users u on u.id=e.actor
       where r='owner' or e.action not in ('member','revoke') order by e.id desc limit 100) t),'[]')
 ) from rondeau.site s);
end $$;

create or replace function public.rn_write(op text, payload jsonb, expected bigint) returns bigint
language plpgsql security definer set search_path=''
as $$
declare
 r text; cur bigint; pid uuid:=nullif(payload->>'id','')::uuid; ref uuid;
 label text:=trim(payload->>'name'); info text; cat text; media text[]; k text; primary_v jsonb; person uuid;
 price_in numeric:=nullif(payload->>'price','')::numeric; sale_in numeric:=nullif(payload->>'sale','')::numeric;
 ids uuid[]; newprefs jsonb; role_in text:=payload->>'role'; isnew boolean:=pid is null;
begin
 if not public.is_admin() then raise exception 'Accès refusé.' using errcode='42501'; end if;
 select rev into cur from rondeau.site where id for update;
 r:=rondeau.my_role();
 if r is null or (r='stock' and op<>'stock') or (r<>'owner' and op in ('member','revoke','settings')) then
    raise exception 'Droits insuffisants.' using errcode='42501';
 end if;
 if cur is distinct from expected then raise exception 'La boutique a changé. Actualisez le panneau avant de réessayer.' using errcode='40001'; end if;
 if jsonb_typeof(payload) is distinct from 'object' or length(payload::text)>500000 then raise exception 'Contenu invalide.'; end if;
 info:=label;
 if op in ('stock','publish','trash','restore') or (op='product' and pid is not null) then
   select name into info from public.products where id=pid and rn_removed=(op='restore') for update;
   if not found then raise exception 'Article introuvable.'; end if;
 end if;

 case op
 when 'product' then
   ref:=(payload->>'categoryId')::uuid;
   if jsonb_typeof(payload->'colors') is distinct from 'array' then raise exception 'Rechargez le panneau V1.4.'; end if;
   select value into primary_v from jsonb_array_elements(payload->'colors') where value->'main'='true'::jsonb limit 1;
   select name into cat from rondeau.categories where id=ref;
   if cat is null or coalesce(label,'')='' or length(label)>160 or coalesce(trim(primary_v->>'name'),'')=''
     or price_in is null or price_in<=0 or price_in>9999999 or round(price_in,2)<>price_in
     or sale_in is not null and (sale_in<0 or sale_in>=price_in or round(sale_in,2)<>sale_in)
     then raise exception 'Vérifiez le nom, la catégorie, la couleur et les prix.'; end if;
   media:=array(select jsonb_array_elements_text(primary_v->'images'));
   if isnew then
     pid:=gen_random_uuid();
     insert into public.products(id,name,description,price,category,color,images,active,created_at,rn_category,rn_material,rn_care,rn_new,rn_sale)
      values(pid,label,coalesce(payload->>'description',''),price_in,
        case when cat in ('Hauts','Bas','Accessoires') then cat else 'Hauts' end,
        trim(primary_v->>'name'),media,(payload->>'active')::boolean,now(),ref,
        coalesce(payload->>'material',''),coalesce(payload->>'care',''),(payload->>'fresh')::boolean,sale_in);
   else
     update public.products set name=label,description=coalesce(payload->>'description',''),price=price_in,
       category=case when cat in ('Hauts','Bas','Accessoires') then cat else category end,
       color=trim(primary_v->>'name'),images=media,active=(payload->>'active')::boolean,rn_category=ref,
       rn_material=coalesce(payload->>'material',''),rn_care=coalesce(payload->>'care',''),
       rn_new=(payload->>'fresh')::boolean,rn_sale=sale_in where id=pid;
   end if;
   perform rondeau.write_colors(pid,payload->'colors',false);
   info:=case when isnew then 'Création · ' else 'Modification · ' end||label;
 when 'stock' then
   perform rondeau.write_colors(pid,payload->'colors',true);
   info:=info||' · '||(select string_agg(c.name||' × '||
      (select coalesce(sum(qty),0) from rondeau.color_stock where color_id=c.id and offered),', ' order by c.position)
      from rondeau.colors c where c.product_id=pid and not c.archived);
 when 'publish' then
   update public.products set active=(payload->>'active')::boolean where id=pid;
   info:=info||case when (payload->>'active')::boolean then ' · En ligne' else ' · Brouillon' end;
 when 'trash','restore' then
   update public.products set active=false,rn_removed=(op='trash') where id=pid;
 when 'category' then
   if isnew then insert into rondeau.categories(name,position) values(label,(payload->>'position')::int);
   else update rondeau.categories set name=label,position=(payload->>'position')::int where id=pid;
     if not found then raise exception 'Catégorie inconnue.'; end if;
   end if;
 when 'dropCategory' then
   if exists(select from public.products where rn_category=pid) then raise exception 'Réaffectez les articles de cette catégorie, y compris ceux de la corbeille.'; end if;
   delete from rondeau.categories where id=pid returning name into info;
 when 'collection' then
   ids:=array(select distinct x::uuid from jsonb_array_elements_text(payload->'items') x);
   if exists(select from unnest(ids) i where not exists(select from public.products p where p.id=i)) then raise exception 'Article inconnu.'; end if;
   k:=nullif(payload->>'cover','');
   if k is not null then perform rondeau.check_media(k); end if;
   if coalesce(payload->>'signature','') not in ('','games','basics')
     then raise exception 'Emplacement de collection inconnu.'; end if;
   if length(payload->>'description')>5000 then raise exception 'Description trop longue.'; end if;
   insert into rondeau.collections(id,name,position,featured,published,items,description,cover,signature)
    values(coalesce(pid,gen_random_uuid()),label,(payload->>'position')::int,(payload->>'featured')::boolean,
      (payload->>'published')::boolean,ids,coalesce(payload->>'description',''),k,nullif(payload->>'signature',''))
    on conflict(id) do update set name=excluded.name,position=excluded.position,featured=excluded.featured,
      published=excluded.published,items=excluded.items,
      description=case when payload ? 'description' then excluded.description else rondeau.collections.description end,
      signature=case when payload ? 'signature' then excluded.signature else rondeau.collections.signature end,
      cover=case when payload ? 'cover' then excluded.cover else rondeau.collections.cover end
    where rondeau.collections.id=pid;
 when 'dropCollection' then delete from rondeau.collections where id=pid returning name into info;
 when 'promo' then
   insert into rondeau.promos(id,name,code,percent,starts,ends,enabled)
     values(coalesce(pid,gen_random_uuid()),label,nullif(upper(trim(payload->>'code')),''),(payload->>'percent')::numeric,
            nullif(payload->>'starts','')::timestamptz,nullif(payload->>'ends','')::timestamptz,(payload->>'enabled')::boolean)
     on conflict(id) do update set name=excluded.name,code=excluded.code,percent=excluded.percent,starts=excluded.starts,ends=excluded.ends,enabled=excluded.enabled where rondeau.promos.id=pid;
 when 'dropPromo' then delete from rondeau.promos where id=pid returning name into info;
 when 'appearance','settings' then
   select coalesce(jsonb_object_agg(key,value),'{}') into newprefs from jsonb_each(payload)
   where (op='appearance' and key in ('title','subtitle','button','announcement','footer','logo','banner','banner2','showNew','showCats','target','watermark'))
      or (op='settings' and key in ('store','contact','phone','instagram','tiktok','shipping','shippingCost','freeFrom','codes','address'));
   foreach k in array array['banner','banner2','logo'] loop
     if coalesce(newprefs->>k,'')<>'' then perform rondeau.check_media(newprefs->>k); end if;
   end loop;
   if op='settings' then update rondeau.site set threshold=(payload->>'threshold')::int where id=true; end if;
   update rondeau.site set prefs=prefs||newprefs where id=true;
   info:=case when op='settings' then 'Informations et livraison' else 'Page d’accueil et identité' end;
 when 'member','revoke' then
   if op='member' then
     select id into person from auth.users where lower(email)=lower(trim(payload->>'email')) and email_confirmed_at is not null;
     if person is null then raise exception 'Ce compte doit d’abord être créé et confirmé dans Supabase Auth.'; end if;
   else person:=pid; end if;
   if person=auth.uid() then raise exception 'Impossible de modifier votre propre accès.'; end if;
   if op='revoke' then delete from rondeau.members where uid=person;
   else insert into rondeau.members(uid,access) values(person,role_in) on conflict(uid) do update set access=excluded.access where rondeau.members.uid=person;
   end if;
   select email||case when op='member' then ' · '||role_in else '' end into info from auth.users where id=person;
 else raise exception 'Action non disponible.';
 end case;
 if info is null then raise exception 'Élément introuvable.'; end if;
 insert into rondeau.events(actor,action,detail) values(auth.uid(),op,left(info,500));
 update rondeau.site set rev=rev+1 where id=true;
 return cur+1;
end $$;


-- Toutes les écritures transitent par le contrôle de rôle et de révision de rn_write.
revoke all on function rondeau.product_list(boolean),rondeau.write_colors(uuid,jsonb,boolean),
  rondeau.write_sizes(uuid,jsonb,boolean) from public,anon,authenticated;
revoke all on function public.rn_write(text,jsonb,bigint),public.rn_admin(),public.rn_catalogue(),
 public.rn_media(text) from public,anon,authenticated;
grant execute on function public.rn_write(text,jsonb,bigint),public.rn_admin() to authenticated;
grant execute on function public.rn_catalogue(),public.rn_media(text) to anon,authenticated;
do $$
declare rel regclass; api_role text;
begin
 if exists(select from public.products p where not exists(
   select from rondeau.colors c where c.product_id=p.id and c.main and not c.archived)) then
   raise exception 'Article sans couleur principale.';
 end if;
 foreach rel in array array['rondeau.colors'::regclass,'rondeau.color_stock'::regclass,'rondeau.collections'::regclass,
  'public.products'::regclass,'public.product_variants'::regclass,'rondeau.members'::regclass] loop
   if not (select relrowsecurity from pg_class where oid=rel) then raise exception 'RLS absente sur %',rel; end if;
   foreach api_role in array array['anon','authenticated'] loop
     if has_table_privilege(api_role,rel,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE') or
        has_any_column_privilege(api_role,rel,'SELECT,INSERT,UPDATE') then
       raise exception 'Accès direct inattendu sur %',rel;
     end if;
   end loop;
 end loop;
 if has_function_privilege('anon','public.rn_write(text,jsonb,bigint)','EXECUTE') or
    has_function_privilege('anon','public.rn_admin()','EXECUTE') or
    has_function_privilege('authenticated','rondeau.write_colors(uuid,jsonb,boolean)','EXECUTE') then
   raise exception 'Permissions non conformes.';
 end if;
end $$;
notify pgrst,'reload schema';
commit;
