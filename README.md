# Innova Navarra

Holaaa:
Comunidad para innovadores, empresas, mentores, inversores y programas de Navarra.
Next.js 16 (App Router, Cache Components) + Supabase (Postgres + Auth con correo y contraseña).

## Puesta en marcha

1. Crea un proyecto en [Supabase](https://supabase.com).
2. En **SQL Editor**, ejecuta `supabase/migrations/20261203000000_init.sql`.
   Opcional: ejecuta después `supabase/seed.sql` para cargar perfiles y publicaciones de ejemplo.
3. En **Authentication → URL Configuration**:
   - *Site URL*: la URL pública (en local, `http://localhost:3000`).
   - *Redirect URLs*: añade `http://localhost:3000/**` y `https://innova-navarra.vercel.app/**`
     (confirmación de registro y recuperación de contraseña vuelven a `/auth/confirm`).
4. Copia `.env.example` a `.env.local` y rellena la URL y la *publishable key* (Settings → API).
5. `npm install && npm run dev`.

Con la CLI de Supabase en local: `supabase start` y `supabase db reset` aplican migración y seed.

> El correo integrado de Supabase tiene un límite muy bajo de envíos por hora. Para producción,
> configura un SMTP propio en **Authentication → SMTP Settings**.

## Privacidad: quién ve qué

La clave publicable llega al navegador, así que **todas las reglas viven en la base de datos**:

- `profiles` no se puede leer directamente salvo tu propia fila. Los perfiles ajenos solo se
  leen mediante la función `visible_profiles()`, que vacía cada campo que el visitante no puede ver.
- Cada campo tiene un nivel: `public` (cualquiera), `members` (usuarios registrados),
  `connections` (conexiones aceptadas) o `private` (solo el dueño). Nombre y perfil (rol) son siempre públicos.
- Los valores por defecto por rol están en `src/lib/roles.ts` (`defaultVisibility`). Un campo sin
  nivel guardado se trata como `members`.
- Publicaciones, respuestas y apoyos: solo miembros. Conexiones y mensajes: solo las dos personas implicadas.
- `verified` no lo puede modificar el usuario; se marca desde el panel de Supabase.

## Estructura

- `src/lib/dal.ts`: única capa de lectura (server-only), siempre con la sesión del visitante.
- `src/app/actions.ts`: Server Actions; cada una revalida la sesión y la entrada.
- `src/proxy.ts`: refresca la cookie de sesión de Supabase.
- `supabase/migrations/`: esquema, RLS y función de visibilidad.
