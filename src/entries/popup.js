import { COPY_MESSAGE, DOWNLOAD_MESSAGE } from "../core/copy.js";
import { adapterForUrl, isSupportedUrl } from "../platforms/registry.js";
import { t } from "../core/i18n.js";

document.documentElement.lang = chrome.i18n.getUILanguage();
for (const element of document.querySelectorAll("[data-i18n]")) element.textContent = t(element.dataset.i18n);

async function sendCopyMessage() {
  const status = document.getElementById("status");
  status.textContent = t("statusCopying");
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return void (status.textContent = t("statusNoTab"));
  if (!isSupportedUrl(tab.url || "")) return void (status.textContent = t("statusUnsupported"));
  try {
    const native = Boolean(adapterForUrl(tab.url || "")?.copyNative);
    const message = { type: COPY_MESSAGE, ...(native ? { handoff: true } : {}) };
    let response;
    try {
      response = await chrome.tabs.sendMessage(tab.id, message);
    } catch (_error) {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
      response = await chrome.tabs.sendMessage(tab.id, message);
    }
    if (native && response?.accepted) return window.close();
    status.textContent = response?.ok
      ? response.source === "native" ? response.message : t("statusCopied", [response.messages.toLocaleString(), response.characters.toLocaleString(), response.platform])
      : response?.error || t("statusCopyFailed");
  } catch (error) {
    status.textContent = error?.message || t("statusCopyFailed");
  }
}

async function sendDownloadMessage() {
  const status = document.getElementById("status");
  status.textContent = t("statusPreparingDownload");
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return void (status.textContent = t("statusNoTab"));
  if (!isSupportedUrl(tab.url || "")) return void (status.textContent = t("statusUnsupported"));
  const message = { type: DOWNLOAD_MESSAGE };
  try {
    let response;
    try {
      response = await chrome.tabs.sendMessage(tab.id, message);
    } catch (_error) {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
      response = await chrome.tabs.sendMessage(tab.id, message);
    }
    status.textContent = response?.ok
      ? t("statusDownloaded", response.filename)
      : response?.error || t("statusDownloadFailed");
  } catch (error) {
    status.textContent = error?.message || t("statusDownloadFailed");
  }
}

document.getElementById("copy").addEventListener("click", () => sendCopyMessage());
document.getElementById("download").addEventListener("click", () => sendDownloadMessage());
