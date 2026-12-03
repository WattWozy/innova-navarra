import { PostItem, Profile, RoleId } from "@/types/community";

export function filterPosts(
  posts: PostItem[],
  profiles: Profile[],
  options: { typeFilter: PostItem["type"] | "all"; roleFilter: RoleId | "all"; query: string }
): PostItem[] {
  const q = options.query.trim().toLowerCase();
  const profileMap = new Map(profiles.map((p) => [p.id, p]));

  return posts.filter((post) => {
    if (options.typeFilter !== "all" && post.type !== options.typeFilter) return false;
    const author = profileMap.get(post.authorId);
    if (options.roleFilter !== "all" && author?.role !== options.roleFilter) return false;
    if (!q) return true;

    const haystack = [
      post.title,
      post.body,
      post.tags.join(" "),
      author?.name ?? "",
      author?.organization ?? "",
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });
}

export function filterProfiles(
  profiles: Profile[],
  options: { roleFilter: RoleId | "all"; query: string }
): Profile[] {
  const q = options.query.trim().toLowerCase();

  return profiles.filter((p) => {
    if (options.roleFilter !== "all" && p.role !== options.roleFilter) return false;
    if (!q) return true;

    const haystack = [
      p.name,
      p.headline,
      p.organization,
      p.location,
      p.bio,
      p.offers.join(" "),
      p.needs.join(" "),
      Object.values(p.roleDetails).join(" "),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });
}
