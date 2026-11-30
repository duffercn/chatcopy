import { cleanText } from "./content.js";

const LABELS = { user: "User", tool: "Tool", system: "System" };
const ASSISTANT_LABELS = { chatgpt: "ChatGPT", claude: "Claude", grok: "Grok", deepseek: "DeepSeek", perplexity: "Perplexity", qianwen: "Qianwen", doubao: "Doubao", gemini: "Gemini" };

// Messages are separated by a rule that cannot collide with conversation text.
// A plain `---` was ambiguous: assistants routinely emit Markdown horizontal
// rules, so a pasted transcript had no trustworthy message boundary. Box-drawing
// characters are not Markdown syntax and are unlikely to appear in replies.
const MESSAGE_SEPARATOR = "\n\n────────────────────\n\n";

function formatAttachment(item) {
  const name = item?.name || item?.fileName;
  if (name) return `[Attachment: ${name}]`;
  return /image/i.test(item?.type || "") ? "[Image]" : `[${item?.type || "Attachment"}]`;
}

function formatReference(item) {
  const title = item?.title || item?.url || "Source";
  return item?.url ? `[Source: ${title}](${item.url})` : `[Source: ${title}]`;
}

export function formatConversation(conversation) {
  return conversation.messages
    .map(({ role, text, attachments = [], references = [] }) => {
      const label = role === "assistant" ? ASSISTANT_LABELS[conversation.platform] || "Assistant" : LABELS[role] || "Message";
      const body = cleanText([
        text,
        ...attachments.map(formatAttachment),
        ...references.map(formatReference)
      ].filter(Boolean).join("\n\n"));
      return `${label}:\n${body}`;
    })
    .join(MESSAGE_SEPARATOR);
}

const PLATFORM_NAMES = { ...ASSISTANT_LABELS };

function firstLine(text = "") {
  return String(text).split("\n").map((line) => line.trim()).find(Boolean) || "";
}

/** A human title: the site's own title, else the first line of the first prompt. */
export function conversationTitle(conversation) {
  const own = firstLine(conversation.title);
  if (own) return own;
  const prompt = firstLine(conversation.messages?.find((message) => message.role === "user")?.text);
  if (!prompt) return "Conversation";
  const chars = [...prompt];
  return chars.length > 40 ? `${chars.slice(0, 40).join("").trim()}…` : prompt;
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function localDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The downloadable file: a short metadata header, then the same transcript as the clipboard. */
export function formatMarkdownDocument(conversation, { url = "", exportedAt = new Date() } = {}) {
  const meta = [
    `- Platform: ${PLATFORM_NAMES[conversation.platform] || conversation.platform || "Unknown"}`,
    `- Exported: ${localDate(exportedAt)} ${pad(exportedAt.getHours())}:${pad(exportedAt.getMinutes())}`,
    url ? `- Source: ${url}` : ""
  ].filter(Boolean).join("\n");
  return `# ${conversationTitle(conversation)}\n\n${meta}${MESSAGE_SEPARATOR}${formatConversation(conversation)}\n`;
}

/** `Title - Platform - YYYY-MM-DD.md`, safe on Windows, macOS and Linux. */
export function markdownFilename(conversation, exportedAt = new Date()) {
  const title = [...conversationTitle(conversation)
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[.\s]+|[.\s]+$/g, "")]
    .slice(0, 80).join("").trim() || "Conversation";
  const platform = PLATFORM_NAMES[conversation.platform] || "Chat";
  return `${title} - ${platform} - ${localDate(exportedAt)}.md`;
}
