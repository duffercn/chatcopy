import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { t } from "../src/core/i18n.js";

const root = new URL("../_locales/", import.meta.url);
const read = (locale) => JSON.parse(readFileSync(new URL(`${locale}/messages.json`, root), "utf8"));
const locales = readdirSync(root);
const en = read("en");
const SITES = ["ChatGPT", "Claude", "Gemini", "Grok", "DeepSeek", "Doubao", "豆包"];

describe("i18n", () => {
  it("ships the eight agreed locales", () => {
    expect(locales.sort()).toEqual(["de", "en", "es", "fr", "ja", "ko", "zh_CN", "zh_TW"]);
  });

  it.each(locales)("%s has every key with the same placeholders", (locale) => {
    const messages = read(locale);
    expect(Object.keys(messages).sort()).toEqual(Object.keys(en).sort());
    for (const [key, entry] of Object.entries(en)) {
      const names = Object.keys(entry.placeholders || {}).sort();
      expect(Object.keys(messages[key].placeholders || {}).sort()).toEqual(names);
      for (const name of names) expect(messages[key].message).toContain(`$${name.toUpperCase()}$`);
      expect(messages[key].message.trim()).not.toBe("");
    }
  });

  // Chrome Web Store spam FAQ: list at most five supported sites in metadata.
  it.each(locales)("%s description names at most five sites (store keyword rule)", (locale) => {
    const text = read(locale).extDescription.message;
    expect(SITES.filter((site) => text.includes(site)).length).toBeLessThanOrEqual(5);
    expect(text.length).toBeLessThanOrEqual(132);
  });

  it("resolves every manifest message", () => {
    const manifest = readFileSync(new URL("../manifest.json", import.meta.url), "utf8");
    const keys = [...manifest.matchAll(/__MSG_(\w+)__/g)].map((match) => match[1]);
    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) expect(en[key]).toBeDefined();
    expect(JSON.parse(manifest).default_locale).toBe("en");
  });

  it("falls back to English with substitutions outside the extension", () => {
    expect(t("buttonCopy", [], undefined)).toBe("Copy chat");
    expect(t("stateFailed", "download_failed", undefined)).toBe("Failed: download_failed");
    expect(t("statusCopied", [3, "1,200", "claude"], undefined)).toBe("Copied 3 messages and 1,200 characters from claude.");
  });

  it("prefers chrome.i18n when it has the message", () => {
    const i18n = { getMessage: (key, subs) => (key === "stateFailed" ? `失败：${subs[0]}` : "") };
    expect(t("stateFailed", "x", i18n)).toBe("失败：x");
    expect(t("buttonCopy", [], i18n)).toBe("Copy chat");
  });
});
