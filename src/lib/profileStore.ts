"use client";

import { useSyncExternalStore } from "react";
import { INITIAL_PROFILES } from "@/data/seed";
import { Profile } from "@/types/community";

/*
 * Client-side profile store. Seed profiles are the base; edits are saved as
 * per-id overrides in localStorage so they survive navigation between the
 * home page and /profiles/[id] (and page reloads). Swap for a real API later.
 */

const STORAGE_KEY = "innova:profile-overrides";
const EMPTY: Record<string, Profile> = {};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedOverrides: Record<string, Profile> = EMPTY;
let cachedProfiles: Profile[] = INITIAL_PROFILES;

function readOverrides(): Record<string, Profile> {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {}
  if (raw === cachedRaw) return cachedOverrides;
  cachedRaw = raw;
  try {
    cachedOverrides = raw ? (JSON.parse(raw) as Record<string, Profile>) : EMPTY;
  } catch {
    cachedOverrides = EMPTY;
  }
  cachedProfiles = INITIAL_PROFILES.map((p) => cachedOverrides[p.id] ?? p);
  return cachedOverrides;
}

function getProfilesSnapshot(): Profile[] {
  readOverrides();
  return cachedProfiles;
}

function getServerSnapshot(): Profile[] {
  return INITIAL_PROFILES;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Keep other open tabs in sync too.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function saveProfile(updated: Profile) {
  const next = { ...readOverrides(), [updated.id]: updated };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

export function useProfiles(): Profile[] {
  return useSyncExternalStore(subscribe, getProfilesSnapshot, getServerSnapshot);
}
