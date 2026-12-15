<p align="center"><img src="icons/icon128.png" width="96" alt="ChatCopy logo"></p>

# ChatCopy

Copy a whole AI chat conversation in one click, with roles and formatting kept. Everything is processed locally in your browser.

Website: [springlet.app/chatcopy](https://springlet.app/chatcopy/)

English | [简体中文](README.zh-CN.md)

## Install

**[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/agefjnchhjcoielgfcoafddcfmkgbdgk)** — recommended, free, and it updates automatically. Or download the ZIP from [Releases](https://github.com/duffercn/chatcopy/releases/latest) and follow [Manual install (ZIP)](#manual-install-zip).

![The Copy chat button, with Download .md unfolded on hover](store-assets/0.8.0/screenshot-1-copy-or-download.png)

*Click Copy chat. Hover over it to reveal Download .md.*

![The conversation is copied and downloaded](store-assets/0.8.0/screenshot-2-done.png)

*The whole conversation is copied, ready to paste, or saved as a Markdown file.*

## Supported sites

- ChatGPT — chatgpt.com
- Claude — claude.ai
- Gemini — gemini.google.com
- Grok — grok.com
- DeepSeek — chat.deepseek.com
- Doubao (豆包) — doubao.com

## How to use

1. Sign in to the site as usual.
2. Open a saved conversation.
3. Click the floating **Copy chat** button on the right edge of the page, or click the toolbar icon and choose **Copy current conversation**, or press `Ctrl+Shift+C` (`Command+Shift+C` on macOS).
4. Paste wherever you need the transcript.

To save the conversation as a Markdown file instead, hover over **Copy chat** and click **Download .md** when it unfolds below, or choose **Download as Markdown** in the toolbar popup. The file is named after the conversation and starts with its title, site, export time and link. A keyboard shortcut for downloading can be set at `chrome://extensions/shortcuts`.

Buttons and messages follow your browser language: English, 简体中文, 繁體中文, 日本語, 한국어, Español, Français and Deutsch.

## Why not just select all?

Long conversations only load the messages near the screen, so select-all misses most of the chat — in our tests on long ChatGPT and Claude chats it captured under 10% of the text. What it does capture loses who said what, and arrives without code blocks or tables.

## What you get

- Every message, in order, labelled by role.
- Markdown kept as written: headings, lists, tables, fenced code blocks, links.
- Cited sources as links you can follow.
- Images, files and attachments marked, never silently dropped.
- Hidden reasoning, notices and suggested follow-ups left out.

## Privacy

Your conversation is processed locally in your browser. It is not uploaded to the developer, there is no analytics, and no history is stored — nothing is kept after the copy. [Privacy policy](https://springlet.app/chatcopy/privacy/)

## Manual install (ZIP)

1. Download `chatcopy-0.8.1.zip` from the [latest Release](https://github.com/duffercn/chatcopy/releases/latest).
2. Unzip it. You get a folder with `manifest.json` inside.
3. Open `chrome://extensions`.
4. Turn on **Developer mode** (top right).
5. Click **Load unpacked** and pick the unzipped folder.
6. Pin the extension so the toolbar icon stays visible.

Manual installs do not auto-update. To update, download the new ZIP and repeat these steps, or install from the Chrome Web Store.

## Known limits

- You must be signed in, and the conversation must be saved.
- A site change can break copying until an update is released.
- Some very long or branched conversations are refused with an error rather than copied partially.

## Support

ChatCopy is free. If it saves you time, you can [buy me a coffee on Ko-fi](https://ko-fi.com/lidahe).

## For developers

Requires Node.js 20 or newer.

```sh
npm install
npm test        # automated tests for each site's conversion logic
npm run build   # writes the loadable extension to dist/
npm run package # builds and zips dist/ into release/
```

Site adapters live in `src/platforms/`.
