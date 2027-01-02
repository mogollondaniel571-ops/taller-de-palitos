-- Explorar · pégalo entero en Supabase > SQL Editor > Run (se puede volver a correr)
create table if not exists perfiles(id uuid primary key references auth.users on delete cascade,nombre text not null,foto text,rol text not null default 'user',baneado boolean not null default false,avisos int not null default 0,creado timestamptz not null default now());
create table if not exists publicaciones(id uuid primary key default gen_random_uuid(),autor uuid not null default auth.uid() references perfiles on delete cascade,
 tipo text not null check(tipo in('modelo','arte','animacion','fuente','efecto')),nombre text not null check(char_length(nombre) between 1 and 60),
 descripcion text not null default '' check(char_length(descripcion)<=300),licencia text not null check(licencia in('libre','licencia')),
 preview text not null,cuadros int not null default 1 check(cuadros between 1 and 24),archivos jsonb not null,oculta boolean not null default false,creado timestamptz not null default now());
create table if not exists reportes(id bigint generated always as identity primary key,publicacion uuid not null references publicaciones on delete cascade,quien uuid not null default auth.uid() references perfiles on delete cascade,motivo text not null check(char_length(motivo) between 1 and 300),creado timestamptz not null default now(),unique(publicacion,quien));
create table if not exists notificaciones(id bigint generated always as identity primary key,para uuid not null references perfiles on delete cascade,tipo text not null,texto text not null,publicacion uuid references publicaciones on delete set null,leida boolean not null default false,creado timestamptz not null default now());

create or replace function es_admin() returns boolean language sql stable security definer set search_path=public as
$$select exists(select 1 from perfiles where id=auth.uid() and rol='admin')$$;
create or replace function puede() returns boolean language sql stable security definer set search_path=public as
$$select exists(select 1 from perfiles where id=auth.uid() and not baneado)$$;
create or replace function limpio(t text) returns boolean language sql immutable as
$$select lower(t) !~ '\m(puta|puto|mierda|verga|pendejo|pendeja|marica|maric[oó]n|cono|coño|hijueputa|chucha|porno|porn|sex|sexo|nude|nazi|fuck|shit|bitch|nigger|nigga|dick|pussy)s?\M'$$;
create or replace function propios(a jsonb,quien uuid) returns boolean language sql immutable as
$$select jsonb_typeof(a)='array' and jsonb_array_length(a) between 1 and 4 and not exists(select 1 from jsonb_array_elements(a) x where coalesce(x->>'ruta','') not like quien::text||'/%')$$;
create or replace function hoy() returns bigint language sql stable security definer set search_path=public as
$$select count(*) from publicaciones where autor=auth.uid() and creado>now()-interval '1 day'$$;

create or replace function nuevo_usuario() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into perfiles(id,nombre,foto) values(new.id,'Creador'||(1000+floor(random()*9000))::int,null) on conflict do nothing; return new; end$$;
drop trigger if exists al_registrarse on auth.users;
create trigger al_registrarse after insert on auth.users for each row execute function nuevo_usuario();

create or replace function al_reportar() returns trigger language plpgsql security definer set search_path=public as $$
declare p publicaciones; n text;
begin select * into p from publicaciones where id=new.publicacion; select nombre into n from perfiles where id=new.quien;
 insert into notificaciones(para,tipo,texto,publicacion) select id,'reporte',n||' reportó «'||p.nombre||'»: '||new.motivo,p.id from perfiles where rol='admin';
 if (select count(*) from reportes where publicacion=p.id)>=3 then update publicaciones set oculta=true where id=p.id; end if; return new; end$$;
drop trigger if exists tras_reporte on reportes;
create trigger tras_reporte after insert on reportes for each row execute function al_reportar();

-- moderación (solo admin)
create or replace function moderar(pub uuid,accion text,mensaje text default '') returns void language plpgsql security definer set search_path=public as $$
declare p publicaciones;
begin if not es_admin() then raise exception 'solo admin'; end if;
 select * into p from publicaciones where id=pub; if p.id is null then raise exception 'ya no existe'; end if;
 if accion='ignorar' then delete from reportes where publicacion=pub; update publicaciones set oculta=false where id=pub;
 elsif accion='borrar' then insert into notificaciones(para,tipo,texto) values(p.autor,'borrado','Se borró tu publicación «'||p.nombre||'»'); delete from publicaciones where id=pub;
 elsif accion='advertir' then update perfiles set avisos=avisos+1 where id=p.autor;
  insert into notificaciones(para,tipo,texto,publicacion) values(p.autor,'aviso','⚠ Advertencia por «'||p.nombre||'»'||case when mensaje<>'' then ': '||left(mensaje,200) else '' end,pub);
  delete from reportes where publicacion=pub;
 elsif accion='banear' then if p.autor=auth.uid() then raise exception 'no puedes banearte'; end if;
  update perfiles set baneado=true where id=p.autor; update publicaciones set oculta=true where autor=p.autor; delete from reportes where publicacion=pub;
  insert into notificaciones(para,tipo,texto) values(p.autor,'baneo','Tu cuenta fue baneada');
 else raise exception 'acción'; end if; end$$;

alter table perfiles enable row level security; alter table publicaciones enable row level security;
alter table reportes enable row level security; alter table notificaciones enable row level security;
revoke all on perfiles,publicaciones,reportes,notificaciones from anon,authenticated;
grant select on perfiles,publicaciones to anon,authenticated;
grant update(nombre) on perfiles to authenticated;
grant insert(tipo,nombre,descripcion,licencia,preview,cuadros,archivos),delete on publicaciones to authenticated;
grant insert(publicacion,motivo),select on reportes to authenticated;
grant select,update(leida),delete on notificaciones to authenticated;

drop policy if exists ver on perfiles; create policy ver on perfiles for select using(true);
drop policy if exists editar on perfiles; create policy editar on perfiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid() and limpio(nombre) and char_length(nombre) between 1 and 30);
drop policy if exists ver on publicaciones; create policy ver on publicaciones for select using(not oculta or autor=auth.uid() or es_admin());
drop policy if exists crear on publicaciones; create policy crear on publicaciones for insert to authenticated with check(autor=auth.uid() and puede() and hoy()<20 and limpio(nombre) and limpio(descripcion) and preview like auth.uid()::text||'/%' and propios(archivos,auth.uid()));
drop policy if exists borrar on publicaciones; create policy borrar on publicaciones for delete to authenticated using(autor=auth.uid() or es_admin());
drop policy if exists crear on reportes; create policy crear on reportes for insert to authenticated with check(quien=auth.uid() and puede());
drop policy if exists ver on reportes; create policy ver on reportes for select to authenticated using(quien=auth.uid() or es_admin());
drop policy if exists mias on notificaciones; create policy mias on notificaciones for all to authenticated using(para=auth.uid()) with check(para=auth.uid());

insert into storage.buckets(id,name,public,file_size_limit) values('vistas','vistas',true,2097152),('archivos','archivos',false,5242880)
on conflict(id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit;
drop policy if exists grc_subir on storage.objects; create policy grc_subir on storage.objects for insert to authenticated
with check(bucket_id in('vistas','archivos') and (storage.foldername(name))[1]=auth.uid()::text and public.puede());
drop policy if exists grc_borrar on storage.objects; create policy grc_borrar on storage.objects for delete to authenticated
using(bucket_id in('vistas','archivos') and ((storage.foldername(name))[1]=auth.uid()::text or public.es_admin()));
drop policy if exists grc_leer on storage.objects; create policy grc_leer on storage.objects for select
using(bucket_id in('vistas','archivos') and ((storage.foldername(name))[1]=auth.uid()::text or public.es_admin()
 or (bucket_id='archivos' and auth.uid() is not null and exists(select 1 from public.publicaciones p where p.licencia='libre' and not p.oculta
   and p.autor::text=(storage.foldername(objects.name))[1] and p.archivos @> jsonb_build_array(jsonb_build_object('ruta',objects.name))))));

alter function limpio(text) set search_path=public;
alter function propios(jsonb,uuid) set search_path=public;
revoke execute on function al_reportar(),nuevo_usuario() from public,anon,authenticated;
revoke execute on function moderar(uuid,text,text),hoy(),puede() from public,anon;
grant execute on function moderar(uuid,text,text),hoy(),puede() to authenticated;

-- likes, favoritos y seguidores. El total va guardado en la publicación o el perfil, así no hay que contar cada vez
alter table publicaciones add column if not exists gustos int not null default 0;
alter table perfiles add column if not exists seguidores int not null default 0;
create table if not exists gustos(publicacion uuid not null references publicaciones on delete cascade,quien uuid not null default auth.uid() references perfiles on delete cascade,creado timestamptz not null default now(),primary key(publicacion,quien));
create table if not exists favoritos(quien uuid not null default auth.uid() references perfiles on delete cascade,publicacion uuid not null references publicaciones on delete cascade,creado timestamptz not null default now(),primary key(quien,publicacion));
create table if not exists seguidos(quien uuid not null default auth.uid() references perfiles on delete cascade,a uuid not null references perfiles on delete cascade,creado timestamptz not null default now(),primary key(quien,a),check(quien<>a));
create index if not exists gustos_creado on gustos(creado);
create index if not exists gustos_quien on gustos(quien);
create index if not exists favoritos_pub on favoritos(publicacion);
create index if not exists seguidos_a on seguidos(a);
create index if not exists publicaciones_gustos on publicaciones(gustos desc,creado desc);

-- un solo aviso por publicación (y uno por perfil para los seguidores): se actualiza en vez de llenar la base
create or replace function avisar(p_para uuid,p_tipo text,p_texto text,p_pub uuid) returns void language plpgsql security definer set search_path=public as $$
declare n notificaciones;
begin select * into n from notificaciones where para=p_para and tipo=p_tipo and publicacion is not distinct from p_pub order by id desc limit 1;
 if n.id is null then insert into notificaciones(para,tipo,texto,publicacion) values(p_para,p_tipo,p_texto,p_pub);
 elsif n.texto<>p_texto then update notificaciones set texto=p_texto,leida=false,creado=now() where id=n.id; end if; end$$;

create or replace function al_gustar() returns trigger language plpgsql security definer set search_path=public as $$
declare p publicaciones;
begin if tg_op='DELETE' then update publicaciones set gustos=greatest(0,gustos-1) where id=old.publicacion; return old; end if;
 update publicaciones set gustos=gustos+1 where id=new.publicacion returning * into p;
 perform avisar(p.autor,'gusto','❤️ '||p.gustos||case when p.gustos=1 then ' like' else ' likes' end||' en «'||p.nombre||'»',p.id); return new; end$$;
drop trigger if exists tras_gusto on gustos;
create trigger tras_gusto after insert or delete on gustos for each row execute function al_gustar();

create or replace function al_seguir() returns trigger language plpgsql security definer set search_path=public as $$
declare t int; n text;
begin if tg_op='DELETE' then update perfiles set seguidores=greatest(0,seguidores-1) where id=old.a; return old; end if;
 update perfiles set seguidores=seguidores+1 where id=new.a returning seguidores into t; select nombre into n from perfiles where id=new.quien;
 perform avisar(new.a,'seguidor','👤 '||n||' te sigue · '||t||case when t=1 then ' seguidor' else ' seguidores' end,null); return new; end$$;
drop trigger if exists tras_seguir on seguidos;
create trigger tras_seguir after insert or delete on seguidos for each row execute function al_seguir();

-- lo más gustado de los últimos días (solo totales, nunca quién dio like)
create or replace function podio(dias int,clase text default '',cuantos int default 50) returns table(id uuid,n bigint) language sql stable security definer set search_path=public as
$$select g.publicacion,count(*) from gustos g join publicaciones p on p.id=g.publicacion where g.creado>now()-make_interval(days=>least(greatest(dias,1),366)) and not p.oculta and (clase='' or p.tipo=clase)
 group by g.publicacion,p.creado order by 2 desc,p.creado desc limit least(greatest(cuantos,1),100)$$;

alter table gustos enable row level security; alter table favoritos enable row level security; alter table seguidos enable row level security;
revoke all on gustos,favoritos,seguidos from anon,authenticated;
grant select,delete on gustos,favoritos,seguidos to authenticated;
grant insert(publicacion) on gustos,favoritos to authenticated;
grant insert(a) on seguidos to authenticated;
drop policy if exists ver on gustos; create policy ver on gustos for select to authenticated using(quien=(select auth.uid()));
drop policy if exists quitar on gustos; create policy quitar on gustos for delete to authenticated using(quien=(select auth.uid()));
drop policy if exists dar on gustos; create policy dar on gustos for insert to authenticated with check(quien=(select auth.uid()) and (select puede()) and exists(select 1 from publicaciones p where p.id=publicacion and not p.oculta and p.autor<>(select auth.uid())));
drop policy if exists ver on favoritos; create policy ver on favoritos for select to authenticated using(quien=(select auth.uid()));
drop policy if exists quitar on favoritos; create policy quitar on favoritos for delete to authenticated using(quien=(select auth.uid()));
drop policy if exists dar on favoritos; create policy dar on favoritos for insert to authenticated with check(quien=(select auth.uid()) and (select puede()) and exists(select 1 from publicaciones p where p.id=publicacion));
drop policy if exists ver on seguidos; create policy ver on seguidos for select to authenticated using(true);
drop policy if exists quitar on seguidos; create policy quitar on seguidos for delete to authenticated using(quien=(select auth.uid()));
drop policy if exists dar on seguidos; create policy dar on seguidos for insert to authenticated with check(quien=(select auth.uid()) and (select puede()));
revoke execute on function avisar(uuid,text,text,uuid),al_gustar(),al_seguir() from public,anon,authenticated;
revoke execute on function podio(int,text,int) from public;
grant execute on function podio(int,text,int) to anon,authenticated;
