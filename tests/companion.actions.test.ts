import { beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({
  userId: "user_1" as string | null,
  grants: [] as string[],
}));

const db = vi.hoisted(() => ({
  companionCount: 0,
  inserts: [] as { table: string; row: Record<string, unknown> }[],
  filters: [] as { table: string; column: string; value: unknown }[],
  rows: {} as Record<string, Record<string, unknown>[]>,
}));

vi.mock("@clerk/nextjs/server", () => ({
  auth: async () => ({
    userId: session.userId,
    has: ({ plan, feature }: { plan?: string; feature?: string }) =>
      session.grants.includes((plan ?? feature) as string),
  }),
}));

vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

// Stands in for the database connection. Records what the actions ask it to do.
vi.mock("@/lib/supabase", () => ({
  createSupabaseClient: () => ({
    from: (table: string) => {
      const inserted: Record<string, unknown>[] = [];
      const query = {
        insert: (row: Record<string, unknown>) => {
          db.inserts.push({ table, row });
          inserted.push({ id: "companion_1", ...row });
          return query;
        },
        select: () => query,
        order: () => query,
        limit: () => query,
        range: () => query,
        in: () => query,
        eq: (column: string, value: unknown) => {
          db.filters.push({ table, column, value });
          return query;
        },
        then: (resolve: (result: unknown) => void) =>
          resolve({
            data: inserted.length ? inserted : (db.rows[table] ?? []),
            error: null,
            count: db.companionCount,
          }),
      };
      return query;
    },
  }),
}));

import {
  addBookmark,
  addToSessionHistory,
  createCompanion,
  getAllCompanions,
  getBookmarkedCompanions,
  getUserCompanions,
  getUserSessions,
} from "@/lib/actions/companion.actions";

const valid = {
  name: "Codey",
  subject: "coding",
  topic: "If-else statements",
  voice: "male",
  style: "casual",
  duration: 15,
};

beforeEach(() => {
  session.userId = "user_1";
  session.grants = ["3_companion_limit"];
  db.companionCount = 0;
  db.inserts = [];
  db.filters = [];
  db.rows = {};
});

describe("createCompanion", () => {
  it("saves a valid companion under the signed-in user", async () => {
    expect(await createCompanion(valid)).toEqual({ ok: true, id: "companion_1" });
    expect(db.inserts).toEqual([
      { table: "companions", row: { ...valid, author: "user_1" } },
    ]);
  });

  it("refuses signed-out visitors", async () => {
    session.userId = null;
    expect(await createCompanion(valid)).toMatchObject({ ok: false });
    expect(db.inserts).toEqual([]);
  });

  it("refuses users who have reached their plan's limit", async () => {
    db.companionCount = 3;
    expect(await createCompanion(valid)).toMatchObject({
      ok: false,
      error: expect.stringContaining("limit"),
    });
    expect(db.inserts).toEqual([]);
  });

  it("lets pro users go past the limit", async () => {
    session.grants = ["pro_companion"];
    db.companionCount = 50;
    expect(await createCompanion(valid)).toMatchObject({ ok: true });
  });

  it("does not save fields the form does not have", async () => {
    const tampered = { ...valid, author: "someone_else", id: "chosen-id" };
    await createCompanion(tampered);
    expect(db.inserts[0].row).toEqual({ ...valid, author: "user_1" });
  });

  it.each([
    ["an empty name", { name: "  " }],
    ["an unknown subject", { subject: "../../etc" }],
    ["an unknown voice", { voice: "robot" }],
    ["an unknown style", { style: "pirate" }],
    ["a session that is too long", { duration: 600 }],
    ["a session that is too short", { duration: 0 }],
  ])("refuses %s", async (_label, change) => {
    expect(await createCompanion({ ...valid, ...change })).toMatchObject({ ok: false });
    expect(db.inserts).toEqual([]);
  });
});

describe("addToSessionHistory", () => {
  it("records the session for the signed-in user", async () => {
    await addToSessionHistory("companion_9");
    expect(db.inserts).toEqual([
      { table: "session_history", row: { companion_id: "companion_9", user_id: "user_1" } },
    ]);
  });

  it("records nothing for signed-out visitors", async () => {
    session.userId = null;
    await addToSessionHistory("companion_9");
    expect(db.inserts).toEqual([]);
  });
});

describe("personal lists", () => {
  it.each([
    ["sessions", getUserSessions, "user_id"],
    ["companions", getUserCompanions, "author"],
    ["bookmarks", getBookmarkedCompanions, "user_id"],
  ])("loads %s for the signed-in user only", async (_label, load, column) => {
    await (load as (id?: string) => Promise<unknown>)("another_user");
    expect(db.filters).toContainEqual(expect.objectContaining({ column, value: "user_1" }));
    expect(db.filters).not.toContainEqual(expect.objectContaining({ value: "another_user" }));
  });

  it("returns nothing to signed-out visitors", async () => {
    session.userId = null;
    expect(await getUserSessions()).toEqual([]);
    expect(await getUserCompanions()).toEqual([]);
    expect(await getBookmarkedCompanions()).toEqual([]);
    expect(db.filters).toEqual([]);
  });
});

describe("bookmarks", () => {
  it("marks the companions the signed-in user has bookmarked", async () => {
    db.rows = {
      companions: [{ id: "a" }, { id: "b" }],
      bookmarks: [{ companion_id: "b" }],
    };
    expect(await getAllCompanions({})).toEqual([
      { id: "a", bookmarked: false },
      { id: "b", bookmarked: true },
    ]);
    expect(db.filters).toContainEqual({ table: "bookmarks", column: "user_id", value: "user_1" });
  });

  it("marks nothing for signed-out visitors", async () => {
    session.userId = null;
    db.rows = { companions: [{ id: "a" }], bookmarks: [{ companion_id: "a" }] };
    expect(await getAllCompanions({})).toEqual([{ id: "a", bookmarked: false }]);
  });

  it("saves a new bookmark", async () => {
    await addBookmark("a", "/companions");
    expect(db.inserts).toEqual([
      { table: "bookmarks", row: { companion_id: "a", user_id: "user_1" } },
    ]);
  });

  it("does not save the same bookmark twice", async () => {
    db.rows = { bookmarks: [{ companion_id: "a" }] };
    await addBookmark("a", "/companions");
    expect(db.inserts).toEqual([]);
  });
});
