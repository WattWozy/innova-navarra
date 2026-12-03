"use client";

import { useState } from "react";
import { ConnectionsView } from "@/components/ConnectionsView";
import { DirectoryView } from "@/components/DirectoryView";
import { FeedView } from "@/components/FeedView";
import { ProfileEditorView } from "@/components/ProfileEditorView";
import { NavTab, TopNav } from "@/components/TopNav";
import { INITIAL_CONNECTIONS, INITIAL_POSTS } from "@/data/seed";
import { saveProfile, useProfiles } from "@/lib/profileStore";
import {
  ConnectionRecord,
  ConnectionStatus,
  PostItem,
  PostType,
  Profile,
} from "@/types/community";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<NavTab>("feed");
  const profiles = useProfiles();
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [connections, setConnections] = useState<ConnectionRecord[]>(INITIAL_CONNECTIONS);
  const [introTarget, setIntroTarget] = useState<Profile | null>(null);
  const [introNote, setIntroNote] = useState("");

  const currentUser = profiles.find((p) => p.id === "p-current") ?? profiles[0];

  function getConnectionStatus(targetId: string): ConnectionStatus {
    const found = connections.find((c) => c.targetProfileId === targetId);
    return found ? found.status : "none";
  }

  function handleSendIntro(e: React.FormEvent) {
    e.preventDefault();
    if (!introTarget || !introNote.trim()) return;

    const existing = connections.find((c) => c.targetProfileId === introTarget.id);
    if (existing) {
      setConnections((prev) =>
        prev.map((c) =>
          c.id === existing.id
            ? { ...c, status: "pending_outgoing", introNote: introNote.trim(), updatedAt: "Just now" }
            : c
        )
      );
    } else {
      setConnections((prev) => [
        {
          id: `conn-${Date.now()}`,
          targetProfileId: introTarget.id,
          status: "pending_outgoing",
          introNote: introNote.trim(),
          updatedAt: "Just now",
          messages: [],
        },
        ...prev,
      ]);
    }
    setIntroNote("");
    setIntroTarget(null);
  }

  function handleCreatePost(payload: {
    type: PostType;
    title: string;
    body: string;
    tags: string[];
  }) {
    const newPost: PostItem = {
      id: `post-${Date.now()}`,
      authorId: currentUser.id,
      type: payload.type,
      title: payload.title,
      body: payload.body,
      tags: payload.tags,
      createdAt: "Just now",
      endorsements: 1,
      endorsedByMe: true,
      replies: [],
    };
    setPosts((prev) => [newPost, ...prev]);
  }

  function handleToggleEndorse(postId: string) {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextEndorsed = !p.endorsedByMe;
        return {
          ...p,
          endorsedByMe: nextEndorsed,
          endorsements: p.endorsements + (nextEndorsed ? 1 : -1),
        };
      })
    );
  }

  function handleAddReply(postId: string, body: string) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              replies: [
                ...p.replies,
                {
                  id: `r-${Date.now()}`,
                  authorId: currentUser.id,
                  authorName: currentUser.name,
                  authorRole: currentUser.role,
                  body,
                  createdAt: "Just now",
                },
              ],
            }
          : p
      )
    );
  }

  function handleAcceptIntro(connectionId: string) {
    setConnections((prev) =>
      prev.map((c) =>
        c.id === connectionId ? { ...c, status: "accepted", updatedAt: "Just now" } : c
      )
    );
  }

  function handleDeclineIntro(connectionId: string) {
    setConnections((prev) => prev.filter((c) => c.id !== connectionId));
  }

  function handleSendMessage(connectionId: string, text: string) {
    setConnections((prev) =>
      prev.map((c) =>
        c.id === connectionId
          ? {
              ...c,
              updatedAt: "Just now",
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  senderId: currentUser.id,
                  senderName: currentUser.name,
                  text,
                  sentAt: "Just now",
                },
              ],
            }
          : c
      )
    );
  }

  const pendingIncomingCount = connections.filter((c) => c.status === "pending_incoming").length;

  return (
    <div className="min-h-screen bg-bg">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingCount={pendingIncomingCount}
      />

      <main className="mx-auto max-w-[1120px] px-4 py-6 sm:px-6">
        {activeTab === "feed" && (
          <FeedView
            posts={posts}
            profiles={profiles}
            currentUser={currentUser}
            getConnectionStatus={getConnectionStatus}
            onOpenIntroModal={(target) => setIntroTarget(target)}
            onRespondToIntro={() => setActiveTab("connections")}
            onCreatePost={handleCreatePost}
            onToggleEndorse={handleToggleEndorse}
            onAddReply={handleAddReply}
          />
        )}

        {activeTab === "directory" && (
          <DirectoryView
            profiles={profiles}
            currentUserId={currentUser.id}
            getConnectionStatus={getConnectionStatus}
            onOpenIntroModal={(target) => setIntroTarget(target)}
            onRespondToIntro={() => setActiveTab("connections")}
          />
        )}

        {activeTab === "connections" && (
          <ConnectionsView
            connections={connections}
            profiles={profiles}
            currentUser={currentUser}
            onAcceptIntro={handleAcceptIntro}
            onDeclineIntro={handleDeclineIntro}
            onSendMessage={handleSendMessage}
          />
        )}

        {activeTab === "profile" && (
          <ProfileEditorView profile={currentUser} onSaveProfile={saveProfile} />
        )}
      </main>

      {/* Double Opt-In Intro Modal */}
      {introTarget && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSendIntro}
            className="w-full max-w-md rounded-lg border border-line bg-surface p-5"
          >
            <h2 className="text-xl font-semibold text-ink">
              Connect with {introTarget.name}
            </h2>
            <p className="mt-0.5 text-sm text-ink-3">{introTarget.headline}</p>

            <textarea
              rows={3}
              required
              placeholder="Say hi and why you'd like to connect…"
              value={introNote}
              onChange={(e) => setIntroNote(e.target.value)}
              className="mt-3 w-full rounded-lg border border-line bg-surface p-2.5 text-base text-ink placeholder:text-ink-4 focus:border-accent focus:outline-none"
            />

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIntroTarget(null);
                  setIntroNote("");
                }}
                className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink-3 hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-on-accent hover:bg-accent-hover"
              >
                Send request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
