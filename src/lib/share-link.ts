const PUBLISHED_ORIGIN = "https://danonekviz.lovable.app";

/** Invite links must open for friends: preview addresses require a Lovable sign-in. */
export function shareUrl(path: string, location: { hostname: string; origin: string } = window.location): string {
  const { hostname, origin } = location;
  const isPreview = hostname.startsWith("id-preview--") || hostname.endsWith(".lovableproject.com") || hostname === "localhost";
  return (isPreview ? PUBLISHED_ORIGIN : origin) + path;
}
