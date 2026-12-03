import "server-only";
import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { timeAgo } from "@/lib/format";
import type {
  ConnectionRecord,
  OwnProfile,
  PostItem,
  Profile,
  RoleId,
  VisibilityLevel,
} from "@/types/community";

/*
 * Data Access Layer: the only module that reads from Supabase.
 * Every query runs with the viewer's own session, so RLS and
 * visible_profiles() decide what comes back; nothing here trusts the client.
 */

const getClient = cache(createSupabaseServerClient);

/** Verified id of the signed-in user, or null for anonymous visitors. */
export const getViewerId = cache(async (): Promise<string | null> => {
  const supabase = await getClient();
  const { data } = await supabase.auth.getClaims();
  return (data?.claims?.sub as string | undefined) ?? null;
});

interface VisibleProfileRow {
  id: string;
  name: string;
  role: RoleId;
  verified: boolean;
  headline: string | null;
  organization: string | null;
  location: string | null;
  bio: string | null;
  offers: string[] | null;
  needs: string[] | null;
  role_details: Record<string, string> | null;
  contact_email: string | null;
  hidden_fields: string[] | null;
}

function toProfile(r: VisibleProfileRow): Profile {
  return {
    id: r.id,
    name: r.name,
    role: r.role,
    verified: r.verified,
    headline: r.headline ?? "",
    organization: r.organization ?? "",
    location: r.location ?? "",
    bio: r.bio ?? "",
    offers: r.offers ?? [],
    needs: r.needs ?? [],
    roleDetails: r.role_details ?? {},
    contactEmail: r.contact_email ?? "",
    hiddenFields: r.hidden_fields ?? [],
  };
}

/** Directory: every onboarded profile, filtered to what the viewer may see. */
export const listProfiles = cache(async (): Promise<Profile[]> => {
  const supabase = await getClient();
  const { data, error } = await supabase.rpc("visible_profiles");
  if (error) throw new Error(`No se pudieron cargar los perfiles: ${error.message}`);
  return (data as VisibleProfileRow[]).map(toProfile);
});

export async function getProfile(id: string): Promise<Profile | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await getClient();
  const { data, error } = await supabase.rpc("visible_profiles", { only_id: id });
  if (error) throw new Error(`No se pudo cargar el perfil: ${error.message}`);
  const row = (data as VisibleProfileRow[])[0];
  return row ? toProfile(row) : null;
}

/** The signed-in user's full profile, including visibility settings. */
export const getOwnProfile = cache(async (): Promise<OwnProfile | null> => {
  const viewerId = await getViewerId();
  if (!viewerId) return null;
  const supabase = await getClient();
  const { data, error } = await supabase.from("profiles").select("*").eq("id", viewerId).maybeSingle();
  if (error) throw new Error(`No se pudo cargar tu perfil: ${error.message}`);
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    role: data.role,
    verified: data.verified,
    headline: data.headline,
    organization: data.organization,
    location: data.location,
    bio: data.bio,
    offers: data.offers,
    needs: data.needs,
    roleDetails: data.role_details ?? {},
    contactEmail: data.contact_email,
    hiddenFields: [],
    visibility: (data.visibility ?? {}) as Record<string, VisibilityLevel>,
    onboarded: data.onboarded,
  };
});

/** Feed for members. Anonymous visitors get nothing (RLS would return nothing anyway). */
export async function listPosts(profiles: Profile[]): Promise<PostItem[]> {
  const viewerId = await getViewerId();
  if (!viewerId) return [];
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("posts")
    .select("id, author_id, type, title, body, tags, created_at, replies(id, author_id, body, created_at), endorsements(profile_id)")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(`No se pudieron cargar las publicaciones: ${error.message}`);

  const byId = new Map(profiles.map((p) => [p.id, p]));
  return data.map((post) => ({
    id: post.id,
    authorId: post.author_id,
    type: post.type,
    title: post.title,
    body: post.body,
    tags: post.tags,
    createdAt: timeAgo(post.created_at),
    endorsements: post.endorsements.length,
    endorsedByMe: post.endorsements.some((e: { profile_id: string }) => e.profile_id === viewerId),
    replies: [...post.replies]
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((r) => {
        const author = byId.get(r.author_id);
        return {
          id: r.id,
          authorId: r.author_id,
          authorName: author?.name ?? "Miembro",
          authorRole: author?.role ?? "innovator",
          body: r.body,
          createdAt: timeAgo(r.created_at),
        };
      }),
  }));
}

/** The viewer's connections, from their side (incoming / outgoing / accepted). */
export async function listConnections(profiles: Profile[]): Promise<ConnectionRecord[]> {
  const viewerId = await getViewerId();
  if (!viewerId) return [];
  const supabase = await getClient();
  const { data, error } = await supabase
    .from("connections")
    .select("id, requester_id, addressee_id, status, intro_note, updated_at, messages(id, sender_id, body, created_at)")
    .order("updated_at", { ascending: false });
  if (error) throw new Error(`No se pudieron cargar las conexiones: ${error.message}`);

  const names = new Map(profiles.map((p) => [p.id, p.name]));
  return data.map((c) => {
    const messages = [...c.messages].sort((a, b) => a.created_at.localeCompare(b.created_at));
    const last = messages.at(-1)?.created_at;
    const updated = last && last > c.updated_at ? last : c.updated_at;
    return {
      id: c.id,
      targetProfileId: c.requester_id === viewerId ? c.addressee_id : c.requester_id,
      status:
        c.status === "accepted"
          ? "accepted"
          : c.requester_id === viewerId
          ? "pending_outgoing"
          : "pending_incoming",
      introNote: c.intro_note,
      updatedAt: timeAgo(updated),
      messages: messages.map((m) => ({
        id: m.id,
        senderId: m.sender_id,
        senderName: names.get(m.sender_id) ?? "Miembro",
        text: m.body,
        sentAt: timeAgo(m.created_at),
      })),
    };
  });
}
