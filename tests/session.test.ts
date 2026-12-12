import { describe, expect, it, vi } from "vitest";
import { formatTranscript, sessionLimitSeconds, startCall } from "@/lib/session";
import { configureAssistant } from "@/lib/utils";
import { voices } from "@/constants";

describe("formatTranscript", () => {
  it("puts the conversation in the order it was spoken", () => {
    const newestFirst = [
      { role: "assistant", content: "Correct!" },
      { role: "user", content: "Four" },
      { role: "assistant", content: "What is 2 + 2?" },
    ];

    expect(formatTranscript(newestFirst)).toBe(
      "assistant: What is 2 + 2?\nuser: Four\nassistant: Correct!",
    );
  });

  it("does not reorder the list it was given", () => {
    const messages = [
      { role: "user", content: "b" },
      { role: "user", content: "a" },
    ];
    formatTranscript(messages);
    expect(messages.map((m) => m.content)).toEqual(["b", "a"]);
  });
});

describe("sessionLimitSeconds", () => {
  it("converts the chosen minutes to seconds", () => {
    expect(sessionLimitSeconds(15)).toBe(900);
    expect(sessionLimitSeconds(45)).toBe(2700);
  });

  it("keeps the limit between 1 and 60 minutes", () => {
    expect(sessionLimitSeconds(0)).toBe(60);
    expect(sessionLimitSeconds(-5)).toBe(60);
    expect(sessionLimitSeconds(999)).toBe(3600);
  });

  it.each([undefined, null, "abc", Number.NaN])("uses 15 minutes for %s", (value) => {
    expect(sessionLimitSeconds(value)).toBe(900);
  });

  it("always returns whole seconds", () => {
    expect(sessionLimitSeconds(1.505)).toBe(90);
  });
});

describe("configureAssistant", () => {
  it("sends the chosen session length to Vapi", () => {
    expect(configureAssistant("male", "casual", 30).maxDurationSeconds).toBe(1800);
  });

  it("uses a supported voice model that answers without a long pause", () => {
    expect(configureAssistant("male", "casual", 15).model).toMatchObject({
      provider: "openai",
      model: "gpt-5.6-luna",
      reasoningEffort: "none",
    });
  });

  it("uses the voice that matches the companion", () => {
    expect(configureAssistant("male", "formal", 15).voice).toMatchObject({
      voiceId: voices.male.formal,
    });
  });

  it("falls back to a working voice when voice or style is unknown", () => {
    expect(configureAssistant("robot", "casual", 15).voice).toMatchObject({ voiceId: "sarah" });
    expect(configureAssistant("male", "pirate", 15).voice).toMatchObject({ voiceId: "sarah" });
  });
});

describe("startCall", () => {
  it("reports success when Vapi returns a call", async () => {
    expect(await startCall(async () => ({ id: "call_1" }))).toBe(true);
  });

  it("reports failure when Vapi returns nothing", async () => {
    expect(await startCall(async () => null)).toBe(false);
  });

  it("reports failure when Vapi throws", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(
      await startCall(async () => {
        throw new Error("Permission denied");
      }),
    ).toBe(false);
  });
});
