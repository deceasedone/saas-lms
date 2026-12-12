import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  user: null as { firstName: string; imageUrl: string } | null,
  companion: undefined as Record<string, unknown> | undefined,
}));

vi.mock("@clerk/nextjs/server", () => ({ currentUser: async () => state.user }));
vi.mock("@/lib/actions/companion.actions", () => ({ getCompanion: async () => state.companion }));
// Starts the voice SDK when imported, which needs a browser.
vi.mock("@/components/CompanionComponent", () => ({ default: () => null }));

import CompanionSession from "@/app/companions/[id]/page";

const open = () => CompanionSession({ params: Promise.resolve({ id: "some-id" }) });

// Next.js redirects by throwing an error that carries the destination.
const redirectTo = (path: string) =>
  expect.objectContaining({ digest: expect.stringContaining(`;${path};`) });

describe("companion page", () => {
  beforeEach(() => {
    state.user = { firstName: "Ada", imageUrl: "/ada.png" };
    state.companion = { name: "Codey", subject: "coding", topic: "Loops", duration: 5 };
  });

  it("opens a companion that exists", async () => {
    await expect(open()).resolves.toBeTruthy();
  });

  it("goes back to the library when the companion does not exist", async () => {
    state.companion = undefined;
    await expect(open()).rejects.toEqual(redirectTo("/companions"));
  });

  it("asks signed-out visitors to sign in", async () => {
    state.user = null;
    await expect(open()).rejects.toEqual(redirectTo("/sign-in"));
  });
});
