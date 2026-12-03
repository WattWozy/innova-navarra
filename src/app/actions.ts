"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { COMMON_FIELDS, getRoleMeta, POST_TYPE_LABELS, ROLES, VISIBILITY_ORDER } from "@/lib/roles";
import type { ActionResult, PostType, RoleId, VisibilityLevel } from "@/types/community";

/*
 * Every action re-reads the session itself and validates its input.
 * RLS in the database is the second line of defence, not the only one.
 */

const fail = (error: string): ActionResult => ({ ok: false, error });
const OK: ActionResult = { ok: true };

async function requireUser() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub as string | undefined;
  return { supabase, userId };
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function list(value: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === "string")
    .map((v) => v.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

const NOT_SIGNED_IN = "Tienes que iniciar sesión.";
const GENERIC = "No se ha podido completar la acción. Inténtalo de nuevo.";

// --- Auth -------------------------------------------------------------------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

async function siteOrigin() {
  const h = await headers();
  return process.env.NEXT_PUBLIC_SITE_URL ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

export async function signIn(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const email = text(formData.get("email"), 254).toLowerCase();
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";
  if (!EMAIL_RE.test(email) || !password) return fail("Introduce tu correo y tu contraseña.");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error?.code === "email_not_confirmed") {
    return fail("Confirma tu correo antes de entrar: revisa el enlace que te enviamos.");
  }
  // Same message for unknown email and wrong password, so accounts can't be probed.
  if (error) return fail("Correo o contraseña incorrectos.");
  redirect("/");
}

export async function signUp(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const email = text(formData.get("email"), 254).toLowerCase();
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";
  if (!EMAIL_RE.test(email)) return fail("Introduce un correo válido.");
  if (password.length < MIN_PASSWORD) return fail(`La contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`);
  if (password.length > 72) return fail("La contraseña es demasiado larga.");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${await siteOrigin()}/auth/confirm` },
  });
  if (error?.code === "weak_password") return fail("La contraseña es demasiado débil. Prueba con una más larga.");
  if (error) return fail("No se ha podido crear la cuenta. Inténtalo más tarde.");
  // With email confirmation off, Supabase signs the user in straight away.
  if (data.session) redirect("/");
  return OK; // Confirmation email sent.
}

export async function requestPasswordReset(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const email = text(formData.get("email"), 254).toLowerCase();
  if (!EMAIL_RE.test(email)) return fail("Introduce un correo válido.");

  const supabase = await createSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteOrigin()}/auth/confirm?next=/nueva-contrasena`,
  });
  // Always report success, whether or not the account exists.
  return OK;
}

export async function updatePassword(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!userId) return fail("El enlace ha caducado. Pide uno nuevo.");
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";
  if (password.length < MIN_PASSWORD) return fail(`La contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`);
  if (password.length > 72) return fail("La contraseña es demasiado larga.");

  const { error } = await supabase.auth.updateUser({ password });
  if (error?.code === "same_password") return fail("La nueva contraseña debe ser distinta de la anterior.");
  if (error) return fail("No se ha podido cambiar la contraseña.");
  redirect("/");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}

// --- Profile ----------------------------------------------------------------

export interface ProfileInput {
  name: string;
  role: RoleId;
  headline: string;
  organization: string;
  location: string;
  bio: string;
  offers: string[];
  needs: string[];
  roleDetails: Record<string, string>;
  contactEmail: string;
  visibility: Record<string, VisibilityLevel>;
}

export async function saveProfile(input: ProfileInput): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!userId) return fail(NOT_SIGNED_IN);

  const role = ROLES.some((r) => r.id === input.role) ? input.role : null;
  if (!role) return fail("Perfil no válido.");
  const name = text(input.name, 120);
  if (!name) return fail("El nombre es obligatorio.");

  const contactEmail = text(input.contactEmail, 254);
  if (contactEmail && !EMAIL_RE.test(contactEmail)) {
    return fail("El correo de contacto no es válido.");
  }

  // Only keep the detail fields that belong to the chosen role.
  const detailKeys = getRoleMeta(role).roleSpecificFields.map((f) => f.key);
  const roleDetails = Object.fromEntries(
    detailKeys.map((k) => [k, text(input.roleDetails?.[k], 300)]).filter(([, v]) => v)
  );

  const allowedKeys = new Set<string>([...COMMON_FIELDS, ...detailKeys]);
  const visibility = Object.fromEntries(
    Object.entries(input.visibility ?? {}).filter(
      ([k, v]) => allowedKeys.has(k) && VISIBILITY_ORDER.includes(v)
    )
  );

  const { error } = await supabase
    .from("profiles")
    .update({
      name,
      role,
      headline: text(input.headline, 200),
      organization: text(input.organization, 160),
      location: text(input.location, 160),
      bio: text(input.bio, 2000),
      offers: list(input.offers, 10, 80),
      needs: list(input.needs, 10, 80),
      role_details: roleDetails,
      contact_email: contactEmail,
      visibility,
      onboarded: true,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
  if (error) return fail(GENERIC);

  refresh();
  return OK;
}

// --- Posts ------------------------------------------------------------------

export async function createPost(input: { type: PostType; title: string; body: string; tags: string[] }): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!userId) return fail(NOT_SIGNED_IN);
  if (!(input.type in POST_TYPE_LABELS)) return fail("Tipo de publicación no válido.");

  const title = text(input.title, 200);
  const body = text(input.body, 5000);
  if (!title || !body) return fail("La publicación necesita título y texto.");

  const tags = list(input.tags, 5, 40).map((t) => t.toLowerCase());
  const { error } = await supabase.from("posts").insert({ author_id: userId, type: input.type, title, body, tags });
  if (error) return fail(GENERIC);

  refresh();
  return OK;
}

export async function toggleEndorse(postId: string): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!userId) return fail(NOT_SIGNED_IN);

  const { data: existing } = await supabase
    .from("endorsements")
    .select("post_id")
    .eq("post_id", postId)
    .eq("profile_id", userId)
    .maybeSingle();

  const { error } = existing
    ? await supabase.from("endorsements").delete().eq("post_id", postId).eq("profile_id", userId)
    : await supabase.from("endorsements").insert({ post_id: postId, profile_id: userId });
  if (error) return fail(GENERIC);

  refresh();
  return OK;
}

export async function addReply(postId: string, body: string): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!userId) return fail(NOT_SIGNED_IN);
  const clean = text(body, 2000);
  if (!clean) return fail("La respuesta está vacía.");

  const { error } = await supabase.from("replies").insert({ post_id: postId, author_id: userId, body: clean });
  if (error) return fail(GENERIC);

  refresh();
  return OK;
}

// --- Connections & messages -------------------------------------------------

export async function sendIntro(targetId: string, note: string): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!userId) return fail(NOT_SIGNED_IN);
  if (targetId === userId) return fail("No puedes conectar contigo.");
  const intro = text(note, 1000);
  if (!intro) return fail("Escribe un mensaje de presentación.");

  const { error } = await supabase
    .from("connections")
    .insert({ requester_id: userId, addressee_id: targetId, intro_note: intro });
  if (error?.code === "23505") return fail("Ya existe una solicitud con esta persona.");
  if (error) return fail(GENERIC);

  refresh();
  return OK;
}

export async function acceptIntro(connectionId: string): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!userId) return fail(NOT_SIGNED_IN);

  const { error } = await supabase
    .from("connections")
    .update({ status: "accepted", updated_at: new Date().toISOString() })
    .eq("id", connectionId)
    .eq("addressee_id", userId);
  if (error) return fail(GENERIC);

  refresh();
  return OK;
}

export async function declineIntro(connectionId: string): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!userId) return fail(NOT_SIGNED_IN);

  const { error } = await supabase.from("connections").delete().eq("id", connectionId);
  if (error) return fail(GENERIC);

  refresh();
  return OK;
}

export async function sendMessage(connectionId: string, body: string): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!userId) return fail(NOT_SIGNED_IN);
  const clean = text(body, 4000);
  if (!clean) return fail("El mensaje está vacío.");

  const { error } = await supabase
    .from("messages")
    .insert({ connection_id: connectionId, sender_id: userId, body: clean });
  if (error) return fail(GENERIC);

  refresh();
  return OK;
}
