import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import NotesContent from "@/components/NotesContent";

const render = (notes: string) => renderToStaticMarkup(createElement(NotesContent, { notes }));
const textOf = (html: string) => html.replace(/<[^>]+>/g, "");

describe("NotesContent", () => {
  it("shows bold text and code without their symbols", () => {
    const html = render("- **Key concept:** use `if` here");
    expect(textOf(html).trim()).toBe("Key concept: use if here");
    expect(html).toMatch(/<strong[^>]*>Key concept:<\/strong>/);
    expect(html).toMatch(/<code[^>]*>if<\/code>/);
  });

  it("removes the extra # the AI sometimes adds to headings", () => {
    const html = render("## # Introduction");
    expect(textOf(html).trim()).toBe("Introduction");
    expect(html).toMatch(/<h3/);
  });

  it("keeps # inside code and text", () => {
    expect(textOf(render("The C# language"))).toContain("C# language");
    expect(textOf(render("```\n# # a comment\n```"))).toContain("# # a comment");
  });

  it("numbers steps from one, even after a bullet list", () => {
    const html = render("- point\n\n1. first\n2. second");
    expect(html).toMatch(/<ul[^>]*>[\s\S]*<\/ul>\s*<ol[^>]*>/);
  });

  it("shows HTML in notes as text instead of running it", () => {
    const html = render('Hi <img src=x onerror="alert(1)">');
    expect(html).not.toContain("<img");
  });
});
