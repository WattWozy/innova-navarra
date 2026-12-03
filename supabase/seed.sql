-- Datos de demostración (ficticios). Para desarrollo, no para producción.
-- `supabase db reset` lo ejecuta automáticamente en local; en un proyecto
-- alojado se puede pegar en el SQL Editor tras la migración.
-- Los usuarios de ejemplo usan @example.com y no pueden iniciar sesión.

insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                        confirmation_token, recovery_token, email_change_token_new, email_change)
select '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email, '', now(),
       '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
from (values
  ('11111111-1111-4111-8111-000000000001'::uuid, 'mikel@example.com'),
  ('11111111-1111-4111-8111-000000000002'::uuid, 'elena@example.com'),
  ('11111111-1111-4111-8111-000000000003'::uuid, 'javier@example.com'),
  ('11111111-1111-4111-8111-000000000004'::uuid, 'carmen@example.com'),
  ('11111111-1111-4111-8111-000000000005'::uuid, 'aitor@example.com')
) as u(id, email)
on conflict (id) do nothing;

-- The on_auth_user_created trigger already inserted empty profiles; fill them in.
update public.profiles p set
  name = v.name, role = v.role::public.role_id, headline = v.headline, organization = v.organization,
  location = v.location, bio = v.bio, offers = v.offers, needs = v.needs,
  role_details = v.role_details::jsonb, visibility = v.visibility::jsonb,
  verified = true, onboarded = true
from (values
  ('11111111-1111-4111-8111-000000000001'::uuid, 'Mikel Ardanaz', 'innovator',
   'Ingeniero de sistemas y fullstack · Herramientas de flujo de trabajo para pymes', 'Bideko Labs', 'Pamplona, Navarra',
   'Centrado en pipelines de datos deterministas, límites de servicio claros y automatización práctica para empresas de la región.',
   array['Arquitectura fullstack', 'Integraciones de datos y APIs', 'Desarrollo rápido de MVP'],
   array['Socios industriales para pilotos', 'Feedback de negocio sobre flujos de presupuestos'],
   '{"stage":"Prototipo listo para piloto","stack":"TypeScript, Next.js, Java, PostgreSQL","repoOrDemo":"https://example.com/demo"}',
   '{"headline":"public","organization":"public","location":"public","bio":"public","offers":"public","needs":"members","contactEmail":"connections","stage":"public","stack":"public","repoOrDemo":"members"}'),
  ('11111111-1111-4111-8111-000000000002'::uuid, 'Elena Mendizábal', 'company',
   'Responsable de Operaciones · Calderería y cerramientos a medida', 'Fábricas del Ebro S.L.', 'Beriáin, Navarra',
   'Gestiona presupuestos a medida, revisión de listas de materiales y planificación de taller en dos plantas de la región.',
   array['Entorno real de pruebas en taller', 'Especificaciones y casos límite del negocio', 'Presupuesto para piloto remunerado'],
   array['Automatización de presupuesto a lista de materiales', 'Sincronización fiable entre ERP y hojas de cálculo'],
   '{"sector":"Calderería y suministro industrial","teamSize":"38 empleados","pilotScope":"Prueba remunerada de 8 semanas en presupuestos a medida"}',
   '{"headline":"public","organization":"public","location":"public","bio":"public","offers":"public","needs":"members","contactEmail":"connections","sector":"public","teamSize":"members","pilotScope":"members"}'),
  ('11111111-1111-4111-8111-000000000003'::uuid, 'Javier Elizalde', 'mentor',
   'Asesor principal de sistemas · Evaluador de ayudas de I+D europeas y regionales', 'Norte Advisory', 'Tudela, Navarra',
   'Asesora a fundadores técnicos y pymes en decisiones de arquitectura, documentación de cumplimiento normativo y preparación para financiación pública.',
   array['Revisiones de arquitectura y alcance', 'Feedback sobre estructura de propuestas de ayudas', 'Presentaciones a perfiles técnicos'],
   array['Equipos en fase temprana preparando pilotos'],
   '{"specialty":"Arquitectura de sistemas y ayudas de I+D","cadence":"3 sesiones al mes","affiliation":"Asesor independiente"}',
   '{"headline":"public","organization":"public","location":"public","bio":"public","offers":"public","needs":"members","contactEmail":"connections","specialty":"public","cadence":"members","affiliation":"public"}'),
  ('11111111-1111-4111-8111-000000000004'::uuid, 'Carmen Uranga', 'investor',
   'Socia · Inversión pre-seed y seed en software B2B de procesos', 'Pirineo Ventures', 'Pamplona / Bilbao',
   'Invierte en fundadores técnicos que resuelven cuellos de botella operativos concretos en industria, logística y cumplimiento normativo.',
   array['Capital pre-seed / seed', 'Contactos con clientes en la península', 'Estructura de salida al mercado'],
   array['Equipos con pilotos validados', 'Métricas claras de unit economics'],
   '{"thesis":"Software B2B de procesos e industrial","ticket":"75.000 € – 300.000 €","geography":"Navarra, País Vasco, España"}',
   '{"headline":"public","organization":"public","location":"public","bio":"public","offers":"public","needs":"members","contactEmail":"connections","thesis":"public","ticket":"members","geography":"public"}'),
  ('11111111-1111-4111-8111-000000000005'::uuid, 'Aitor Goñi', 'host',
   'Coordinador de programa · Emparejamiento de pilotos entre sectores', 'Red Innovación Navarra', 'Pamplona, Navarra',
   'Conecta pymes de la región que tienen problemas operativos bien definidos con equipos capaces de entregar pilotos que funcionen.',
   array['Emparejamiento estructurado de pilotos', 'Visibilidad en demo days', 'Presentaciones dentro del ecosistema'],
   array['Retos de pymes bien definidos', 'Avances frecuentes de los equipos'],
   '{"programName":"Pilot Connect 2027","window":"Inscripciones abiertas hasta febrero","supportType":"Emparejamiento y acceso a espacio de trabajo"}',
   '{"headline":"public","organization":"public","location":"public","bio":"public","offers":"public","needs":"public","contactEmail":"public","programName":"public","window":"public","supportType":"public"}')
) as v(id, name, role, headline, organization, location, bio, offers, needs, role_details, visibility)
where p.id = v.id;

insert into public.posts (id, author_id, type, title, body, tags, created_at) values
  ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000002', 'challenge',
   'Buscamos reducir el tiempo de presupuesto a plano de 3 horas a menos de 20 minutos',
   'Ahora mismo los técnicos comerciales vuelven a teclear las medidas de los PDF y correos de los clientes en hojas de cálculo antes de comprobar la disponibilidad de material. Buscamos a alguien con un prototipo sólido o con interés en definir un piloto acotado.',
   array['presupuestos', 'industria', 'piloto', 'automatización'], now() - interval '2 hours'),
  ('22222222-2222-4222-8222-000000000002', '11111111-1111-4111-8111-000000000001', 'show_tell',
   'Publicada la v0.4 de nuestro validador de esquemas para importaciones recurrentes de hojas de cálculo',
   'Hemos añadido comprobaciones estrictas de columnas y tipos, informes de error claros por fila y snapshots de reversión antes de que los datos lleguen a las tablas finales. Comparto notas sobre lo que más falló en las primeras pruebas.',
   array['contratos-de-datos', 'herramientas', 'typescript'], now() - interval '6 hours'),
  ('22222222-2222-4222-8222-000000000003', '11111111-1111-4111-8111-000000000005', 'update',
   'Cohorte Pilot Connect: publicados 12 retos industriales para el primer trimestre',
   'Cada reto incluye tiempos de ciclo de referencia, limitaciones de las herramientas actuales y un contacto técnico designado por la empresa, para que los equipos puedan valorar el encaje desde el principio.',
   array['pilotos', 'navarra', 'cohorte'], now() - interval '1 day'),
  ('22222222-2222-4222-8222-000000000004', '11111111-1111-4111-8111-000000000003', 'question',
   'Al definir un piloto de 6 semanas con una pyme, ¿qué métrica fijáis primero?',
   'Me interesa saber cómo definís aquí los criterios de éxito de un piloto (tiempo ahorrado por operación, reducción de errores o adopción por un equipo concreto) antes de desarrollar integraciones a medida.',
   array['pilotos', 'producto', 'b2b'], now() - interval '2 days')
on conflict (id) do nothing;

insert into public.replies (post_id, author_id, body, created_at) values
  ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000001',
   'Tenemos un prototipo funcional de planos paramétricos con validación de reglas. Encantados de revisar una ficha técnica de ejemplo y enseñar cómo se comportan las reglas.',
   now() - interval '1 hour');

insert into public.endorsements (post_id, profile_id)
select p.id, u.id
from public.posts p
cross join public.profiles u
where p.author_id <> u.id
  and p.id::text like '22222222-%'
  and u.id::text like '11111111-%'
on conflict do nothing;
