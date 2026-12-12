import { describe, expect, it } from "vitest";
import { matchesAny, searchUrl } from "@/lib/search";

describe("searchUrl", () => {
  it("adds a filter and keeps the others", () => {
    expect(searchUrl("/companions", "subject=maths", "topic", "infinity")).toBe(
      "/companions?subject=maths&topic=infinity",
    );
  });

  it("removes a filter when its value is empty", () => {
    expect(searchUrl("/companions", "subject=maths&topic=infinity", "topic", "")).toBe(
      "/companions?subject=maths",
    );
    expect(searchUrl("/companions", "topic=infinity", "topic", "")).toBe("/companions");
  });

  // Navigating to the current address made the page reload itself endlessly.
  it.each([
    ["no filter is set or wanted", "", "subject", ""],
    ["the filter already has this value", "subject=maths", "subject", "maths"],
    ["only the encoding differs", "topic=a%20b", "topic", "a b"],
  ])("returns null when %s", (_label, current, key, value) => {
    expect(searchUrl("/companions", current, key, value)).toBeNull();
  });
});

describe("matchesAny", () => {
  it("looks for the text in every column", () => {
    expect(matchesAny(["topic", "name"], "infinity")).toBe(
      'topic.ilike."%infinity%",name.ilike."%infinity%"',
    );
  });

  it("keeps commas and brackets inside the search text", () => {
    expect(matchesAny(["topic"], "loops,arrays (basics)")).toBe(
      'topic.ilike."%loops,arrays (basics)%"',
    );
  });

  it("cannot be used to add another condition", () => {
    expect(matchesAny(["topic"], 'x",author.eq."y')).toBe(
      'topic.ilike."%x\\",author.eq.\\"y%"',
    );
  });
});
