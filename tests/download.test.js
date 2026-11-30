import { describe, expect, it, vi } from "vitest";
import { downloadCurrentConversation } from "../src/core/copy.js";
import { conversationTitle, formatMarkdownDocument, markdownFilename } from "../src/core/format.js";

const at = new Date(2026, 11, 1, 9, 5);
const conversation = {
  platform: "chatgpt",
  title: "Weekend hike checklist",
  messages: [{ role: "user", text: "What should I pack?" }, { role: "assistant", text: "Water and a map." }]
};

describe("markdown download", () => {
  it("adds a metadata header above the clipboard transcript", () => {
    expect(formatMarkdownDocument(conversation, { url: "https://chatgpt.com/c/abc", exportedAt: at })).toBe(
      "# Weekend hike checklist\n\n- Platform: ChatGPT\n- Exported: 2026-12-01 09:05\n- Source: https://chatgpt.com/c/abc" +
      "\n\n────────────────────\n\n" +
      "User:\nWhat should I pack?\n\n────────────────────\n\nChatGPT:\nWater and a map.\n"
    );
  });

  it("omits the source line when no URL is known", () => {
    expect(formatMarkdownDocument(conversation, { exportedAt: at })).not.toContain("Source:");
  });

  it("falls back to the first prompt line, then a generic title", () => {
    expect(conversationTitle({ title: "", messages: [{ role: "assistant", text: "Hi" }, { role: "user", text: "\n  帮我规划周末徒步\n细节" }] })).toBe("帮我规划周末徒步");
    expect(conversationTitle({ title: "", messages: [{ role: "user", text: "x".repeat(60) }] })).toBe(`${"x".repeat(40)}…`);
    expect(conversationTitle({ title: "", messages: [{ role: "user", text: "  " }] })).toBe("Conversation");
  });

  it("builds a portable filename", () => {
    expect(markdownFilename(conversation, at)).toBe("Weekend hike checklist - ChatGPT - 2026-12-01.md");
    expect(markdownFilename({ platform: "doubao", title: 'a/b:c*?"<>|. ', messages: [] }, at)).toBe("a b c - Doubao - 2026-12-01.md");
    expect(markdownFilename({ platform: "claude", title: "...", messages: [] }, at)).toBe("Conversation - Claude - 2026-12-01.md");
    const long = markdownFilename({ platform: "grok", title: "长".repeat(200), messages: [] }, at);
    expect(long).toBe(`${"长".repeat(80)} - Grok - 2026-12-01.md`);
  });

  it("saves the document with its filename", async () => {
    const saveFile = vi.fn();
    const result = await downloadCurrentConversation({
      adapter: { extractConversation: vi.fn().mockResolvedValue(conversation) },
      url: "https://chatgpt.com/c/abc",
      saveFile,
      now: () => at
    });
    expect(result).toMatchObject({ ok: true, action: "download", messages: 2, filename: "Weekend hike checklist - ChatGPT - 2026-12-01.md" });
    expect(saveFile).toHaveBeenCalledWith(formatMarkdownDocument(conversation, { url: "https://chatgpt.com/c/abc", exportedAt: at }), result.filename, undefined);
  });

  it("reports failures instead of saving a partial file", async () => {
    const saveFile = vi.fn();
    expect(await downloadCurrentConversation({ adapter: null, saveFile })).toMatchObject({ ok: false, code: "unsupported_platform" });
    expect(await downloadCurrentConversation({ adapter: { copyNative: vi.fn() }, saveFile })).toMatchObject({ ok: false, code: "unsupported_platform" });
    expect(await downloadCurrentConversation({ adapter: { extractConversation: vi.fn().mockResolvedValue({ platform: "test", messages: [] }) }, saveFile })).toMatchObject({ ok: false, code: "empty_conversation" });
    expect(saveFile).not.toHaveBeenCalled();
    const failing = await downloadCurrentConversation({
      adapter: { extractConversation: vi.fn().mockResolvedValue(conversation) },
      saveFile: () => { throw new Error("blocked"); }
    });
    expect(failing).toMatchObject({ ok: false, code: "download_failed" });
  });
});
