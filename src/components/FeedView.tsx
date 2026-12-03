"use client";

import Link from "next/link";
import { useState } from "react";
import { getInitials, getRoleMeta, POST_TYPE_LABELS, ROLES } from "@/lib/roles";
import { filterPosts } from "@/lib/store";
import { ConnectionStatus, PostItem, PostType, Profile, RoleId } from "@/types/community";

interface FeedViewProps {
  posts: PostItem[];
  profiles: Profile[];
  currentUser: Profile;
  getConnectionStatus: (targetId: string) => ConnectionStatus;
  onOpenIntroModal: (targetProfile: Profile) => void;
  onRespondToIntro: () => void;
  onCreatePost: (payload: { type: PostType; title: string; body: string; tags: string[] }) => void;
  onToggleEndorse: (postId: string) => void;
  onAddReply: (postId: string, body: string) => void;
}

const chip = (active: boolean) =>
  `rounded-full px-3 py-1 text-sm transition-colors ${
    active ? "bg-accent font-semibold text-on-accent" : "bg-muted text-ink-3 hover:text-ink"
  }`;

const field =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-base text-ink placeholder:text-ink-4 focus:border-accent focus:outline-none";

export function FeedView({
  posts,
  profiles,
  currentUser,
  getConnectionStatus,
  onOpenIntroModal,
  onRespondToIntro,
  onCreatePost,
  onToggleEndorse,
  onAddReply,
}: FeedViewProps) {
  const [typeFilter, setTypeFilter] = useState<PostType | "all">("all");
  const [roleFilter, setRoleFilter] = useState<RoleId | "all">("all");
  const [query, setQuery] = useState("");

  const [postType, setPostType] = useState<PostType>("update");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const profileMap = new Map(profiles.map((p) => [p.id, p]));
  const visiblePosts = filterPosts(posts, profiles, { typeFilter, roleFilter, query });

  function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 5);

    onCreatePost({
      type: postType,
      title: title.trim(),
      body: body.trim(),
      tags,
    });
    setTitle("");
    setBody("");
    setTagsInput("");
  }

  return (
    <div className="mx-auto max-w-[760px] space-y-4">
      {/* Composer */}
      <form onSubmit={handlePublish} className="space-y-2.5 rounded-xl border border-line bg-surface p-4 sm:p-5">
        <input
          type="text"
          placeholder="¿En qué estás trabajando?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={`${field} font-semibold`}
        />
        {/* Details only appear once a title is started, keeping the feed top light. */}
        {title.trim() && (
          <>
            <textarea
              rows={3}
              placeholder="Añade algunos detalles…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className={field}
            />
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Tipo de publicación"
                value={postType}
                onChange={(e) => setPostType(e.target.value as PostType)}
                className="rounded-lg border border-line bg-surface px-2.5 py-2 text-sm font-medium text-ink focus:border-accent focus:outline-none"
              >
                {Object.entries(POST_TYPE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Etiquetas, separadas por comas"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="min-w-[160px] flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-4 focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-accent px-5 py-2 text-base font-semibold text-on-accent hover:bg-accent-hover focus:outline-none"
              >
                Publicar
              </button>
            </div>
          </>
        )}
      </form>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setTypeFilter("all")} className={chip(typeFilter === "all")}>
          Todo
        </button>
        {Object.entries(POST_TYPE_LABELS).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTypeFilter(k as PostType)}
            className={chip(typeFilter === k)}
          >
            {label}
          </button>
        ))}
        <div className="ml-auto flex w-full gap-2 sm:w-auto">
          <select
            aria-label="Filtrar por perfil"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as RoleId | "all")}
            className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm text-ink focus:border-accent focus:outline-none"
          >
            <option value="all">Todos</option>
            {ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.shortLabel}
              </option>
            ))}
          </select>
          <input
            type="search"
            placeholder="Buscar…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink placeholder:text-ink-4 focus:border-accent focus:outline-none sm:w-44"
          />
        </div>
      </div>

      {/* Stream */}
      <div className="space-y-3">
        {visiblePosts.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface p-8 text-center text-base text-ink-3">
            Aún no hay nada aquí. Prueba con otro filtro.
          </div>
        ) : (
          visiblePosts.map((post) => {
            const author = profileMap.get(post.authorId);
            const roleMeta = author ? getRoleMeta(author.role) : null;
            const connStatus = author ? getConnectionStatus(author.id) : "none";
            const draft = replyDrafts[post.id] ?? "";

            return (
              <article key={post.id} className="rounded-xl border border-line bg-surface p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-bold text-ink">
                      {getInitials(author?.name ?? "U")}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {author ? (
                          <Link
                            href={`/profiles/${author.id}`}
                            className="truncate text-base font-bold text-ink hover:text-accent"
                          >
                            {author.name}
                          </Link>
                        ) : (
                          <span className="text-base font-bold text-ink">Miembro</span>
                        )}
                        {roleMeta && <span className="text-sm text-ink-4">· {roleMeta.shortLabel}</span>}
                      </div>
                      <p className="text-sm text-ink-4">{post.createdAt}</p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-ink-2">
                    {POST_TYPE_LABELS[post.type]}
                  </span>
                </div>

                <h2 className="mb-1.5 text-xl font-bold leading-snug text-ink">{post.title}</h2>
                <p className="mb-3 text-base leading-relaxed text-ink-2">{post.body}</p>

                {post.tags.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <span key={tag} className="text-sm text-accent">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <button
                    type="button"
                    onClick={() => onToggleEndorse(post.id)}
                    aria-pressed={post.endorsedByMe}
                    className={`rounded-full border px-3 py-1 font-semibold ${
                      post.endorsedByMe
                        ? "border-accent bg-accent text-on-accent"
                        : "border-line text-ink-2 hover:border-accent"
                    }`}
                  >
                    👍 Útil · {post.endorsements}
                  </button>

                  {author && author.id !== currentUser.id && (
                    <button
                      type="button"
                      disabled={connStatus === "accepted" || connStatus === "pending_outgoing"}
                      onClick={() =>
                        connStatus === "pending_incoming" ? onRespondToIntro() : onOpenIntroModal(author)
                      }
                      className={`rounded-full px-3 py-1 font-semibold ${
                        connStatus === "none" || connStatus === "pending_incoming"
                          ? "border border-line text-accent hover:border-accent"
                          : "text-ink-4"
                      }`}
                    >
                      {connStatus === "accepted"
                        ? "Conectado"
                        : connStatus === "pending_outgoing"
                        ? "Solicitud enviada"
                        : connStatus === "pending_incoming"
                        ? "Responder solicitud"
                        : "Conectar"}
                    </button>
                  )}
                </div>

                {/* Replies */}
                <div className="mt-3 space-y-2 border-t border-line pt-3">
                  {post.replies.map((reply) => (
                    <div key={reply.id} className="rounded-lg bg-bg px-3 py-2 text-base">
                      <div className="mb-0.5 flex items-center justify-between gap-2">
                        <span className="font-bold text-ink">{reply.authorName}</span>
                        <span className="text-xs text-ink-4">{reply.createdAt}</span>
                      </div>
                      <p className="text-ink-2">{reply.body}</p>
                    </div>
                  ))}

                  <form
                    className="flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!draft.trim()) return;
                      onAddReply(post.id, draft.trim());
                      setReplyDrafts((prev) => ({ ...prev, [post.id]: "" }));
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Escribe una respuesta…"
                      value={draft}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                      className="flex-1 rounded-lg border border-line bg-bg px-3 py-1.5 text-base text-ink placeholder:text-ink-4 focus:border-accent focus:bg-surface focus:outline-none"
                    />
                    {draft.trim() && (
                      <button
                        type="submit"
                        className="rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
                      >
                        Responder
                      </button>
                    )}
                  </form>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
