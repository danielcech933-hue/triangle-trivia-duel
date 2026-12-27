import { describe, expect, it } from "vitest";
import { shareUrl } from "@/lib/share-link";

describe("invite links", () => {
  it("point at the published site when created in the preview", () => {
    const preview = { hostname: "id-preview--abc.lovable.app", origin: "https://id-preview--abc.lovable.app" };
    expect(shareUrl("/online/ABCDE", preview)).toBe("https://danonekviz.lovable.app/online/ABCDE");
  });

  it("keep the current address on the published site", () => {
    const published = { hostname: "danonekviz.lovable.app", origin: "https://danonekviz.lovable.app" };
    expect(shareUrl("/na-lovu/ABCDE", published)).toBe("https://danonekviz.lovable.app/na-lovu/ABCDE");
  });
});
