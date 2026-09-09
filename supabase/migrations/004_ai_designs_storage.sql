-- Bucket público para los diseños IA de referencia generados en /cotizar.
-- Las imágenes se sirven directo al visitante (<img>), por eso el bucket es
-- público en lectura. La escritura la hace solo el servidor (service_role,
-- que omite RLS), así no se necesita policy de inserción.

insert into storage.buckets (id, name, public)
values ('ai-designs', 'ai-designs', true)
on conflict (id) do update set public = true;

drop policy if exists "Lectura publica de disenos IA" on storage.objects;

create policy "Lectura publica de disenos IA"
on storage.objects for select
using (bucket_id = 'ai-designs');
