export type RoleId = "innovator" | "company" | "mentor" | "investor" | "host";

export type PostType = "update" | "challenge" | "show_tell" | "question";

export type ConnectionStatus = "none" | "pending_outgoing" | "pending_incoming" | "accepted";

/** Who can see a profile field. Mirrors public.can_see() in the database. */
export type VisibilityLevel = "public" | "members" | "connections" | "private";

export interface RoleMeta {
  id: RoleId;
  label: string;
  shortLabel: string;
  summary: string;
  roleSpecificFields: {
    key: string;
    label: string;
    placeholder: string;
  }[];
}

/** A profile as the current viewer is allowed to see it. */
export interface Profile {
  id: string;
  name: string;
  headline: string;
  role: RoleId;
  organization: string;
  location: string;
  verified: boolean;
  bio: string;
  offers: string[];
  needs: string[];
  roleDetails: Record<string, string>;
  contactEmail: string;
  /** Field keys withheld from this viewer (shown empty). */
  hiddenFields: string[];
}

/** The signed-in user's own, unfiltered profile. */
export interface OwnProfile extends Profile {
  visibility: Record<string, VisibilityLevel>;
  onboarded: boolean;
}

export interface ReplyItem {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: RoleId;
  body: string;
  createdAt: string;
}

export interface PostItem {
  id: string;
  authorId: string;
  type: PostType;
  title: string;
  body: string;
  tags: string[];
  createdAt: string;
  endorsements: number;
  endorsedByMe?: boolean;
  replies: ReplyItem[];
}

export interface DirectMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  sentAt: string;
}

/** A connection seen from the current user's side. */
export interface ConnectionRecord {
  id: string;
  targetProfileId: string;
  status: Exclude<ConnectionStatus, "none">;
  introNote: string;
  updatedAt: string;
  messages: DirectMessage[];
}

export type ActionResult = { ok: true } | { ok: false; error: string };
