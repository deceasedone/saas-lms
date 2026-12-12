import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it } from "vitest";

// Runs the real migrations in an in-memory Postgres and checks who can do what.
const folder = "supabase/migrations";
const migrations = readdirSync(folder)
  .sort()
  .map((file) => readFileSync(`${folder}/${file}`, "utf8"));

// The parts of Supabase that the migrations rely on.
const supabase = `
  create role anon;
  create role authenticated;
  create schema auth;
  create function auth.jwt() returns jsonb language sql stable as
    $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
  grant usage on schema auth, public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
`;

const companion = "00000000-0000-0000-0000-00000000000a";
let db: PGlite;

/** Runs a query the way the app does. Returns the affected rows, or "refused". */
const as = async (user: string | null, sql: string) => {
  await db.exec(
    user
      ? `set role authenticated; set request.jwt.claims = '${JSON.stringify({ sub: user })}';`
      : `set role anon; set request.jwt.claims = '';`,
  );
  try {
    const result = await db.query(sql);
    return result.rows.length || result.affectedRows || 0;
  } catch (error) {
    if (/row-level security|permission denied/.test(String(error))) return "refused";
    throw error;
  } finally {
    await db.exec("reset role; reset request.jwt.claims;");
  }
};

beforeEach(async () => {
  db = new PGlite();
  await db.exec(supabase);
  for (const migration of migrations) await db.exec(migration);
  await db.exec(`
    insert into companions (id, name, author) values ('${companion}', 'Codey', 'ada');
    insert into session_history (user_id, companion_id) values ('ada', '${companion}');
    insert into bookmarks (user_id, companion_id) values ('ada', '${companion}');
  `);
}, 30_000);

describe("companions", () => {
  it("can be read by everyone", async () => {
    expect(await as(null, "select * from companions")).toBe(1);
    expect(await as("bob", "select * from companions")).toBe(1);
  });

  it("can be created only under your own name", async () => {
    expect(await as("bob", "insert into companions (name, author) values ('Mine', 'bob')")).toBe(1);
    expect(await as("bob", "insert into companions (name, author) values ('Fake', 'ada')")).toBe("refused");
    expect(await as(null, "insert into companions (name, author) values ('Spam', 'ada')")).toBe("refused");
  });

  it("cannot be changed or deleted by someone else", async () => {
    expect(await as("bob", "update companions set name = 'Hacked'")).not.toBe(1);
    expect(await as("bob", "delete from companions")).not.toBe(1);
  });
});

describe.each(["session_history", "bookmarks"])("%s", (table) => {
  const insertFor = (user: string, id: string) =>
    `insert into ${table} (user_id, companion_id) values ('${user}', '${id}')`;

  it("shows you only your own rows", async () => {
    expect(await as("ada", `select * from ${table}`)).toBe(1);
    expect(await as("bob", `select * from ${table}`)).toBe(0);
    expect(await as(null, `select * from ${table}`)).toBe(0);
  });

  it("lets you add rows only for yourself", async () => {
    expect(await as("bob", insertFor("bob", companion))).toBe(1);
    expect(await as("bob", insertFor("ada", companion))).toBe("refused");
    expect(await as(null, insertFor("ada", companion))).toBe("refused");
  });

  it("does not let anyone else delete your rows", async () => {
    expect(await as("bob", `delete from ${table}`)).not.toBe(1);
    expect(await as(null, `delete from ${table}`)).not.toBe(1);
  });
});

it("keeps one copy of bookmarks that were saved twice before the rules changed", async () => {
  const live = new PGlite();
  await live.exec(supabase);
  await live.exec(migrations[0]);
  await live.exec(`
    insert into companions (id, name) values ('${companion}', 'Codey');
    insert into bookmarks (user_id, companion_id) values
      ('ada', '${companion}'), ('ada', '${companion}'), ('bob', '${companion}');
  `);
  await live.exec(migrations[1]);
  const { rows } = await live.query("select user_id from bookmarks order by user_id");
  expect(rows).toEqual([{ user_id: "ada" }, { user_id: "bob" }]);
}, 30_000);

describe("bookmarks", () => {
  it("can be removed by their owner", async () => {
    expect(await as("ada", "delete from bookmarks")).toBe(1);
  });

  it("cannot be saved twice", async () => {
    await expect(
      as("ada", `insert into bookmarks (user_id, companion_id) values ('ada', '${companion}')`),
    ).rejects.toThrow(/duplicate key/);
  });
});
