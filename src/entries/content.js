import { COPY_MESSAGE, DOWNLOAD_MESSAGE, WRITE_CLIPBOARD_MESSAGE, copyCurrentConversation, downloadCurrentConversation } from "../core/copy.js";
import { CopyError, ErrorCode } from "../core/errors.js";
import { adapterForUrl } from "../platforms/registry.js";

import { positionButton } from "../core/placement.js";
import { t } from "../core/i18n.js";

const VERSION = "0.8.0";
const BAR_ID = "cgca-chatcopy-bar";
const BUTTON_ID = "cgca-copy-current-conversation";
const DOWNLOAD_ID = "cgca-download-current-conversation";

// Copy and download are peers: same shape, each reports its own state.
const ACTIONS = {
  [BUTTON_ID]: { label: t("buttonCopy"), title: t("actionCopy"), kind: "copy" },
  [DOWNLOAD_ID]: { label: t("buttonDownload"), title: t("commandDownload"), kind: "download" }
};

if (window.__chatCopyAllLoaded !== VERSION) {
  window.__chatCopyAllLoaded = VERSION;

  let placementFrame = 0;
  function schedulePlacement() {
    if (placementFrame) return;
    placementFrame = requestAnimationFrame(() => {
      placementFrame = 0;
      const bar = document.getElementById(BAR_ID);
      if (bar) positionButton(bar);
    });
  }
  const resizeObserver = new ResizeObserver(schedulePlacement);
  resizeObserver.observe(document.documentElement);
  window.addEventListener("resize", schedulePlacement);
  window.addEventListener("scroll", schedulePlacement, true);

  const resetTimers = {};
  function setButtonState(id, label, state = "", resetAfter = 1800) {
    const button = document.getElementById(id);
    if (!button) return;
    window.clearTimeout(resetTimers[id]);
    button.textContent = label;
    button.dataset.state = state;
    document.getElementById(BAR_ID)?.toggleAttribute("data-busy", state === "busy");
    syncOpen();
    schedulePlacement();
    if (resetAfter) resetTimers[id] = window.setTimeout(() => {
      button.textContent = ACTIONS[id].label;
      button.dataset.state = "";
      syncOpen();
      schedulePlacement();
    }, resetAfter);
  }

  // Keep Download unfolded while it reports a result (e.g. from the popup).
  function syncOpen() {
    const download = document.getElementById(DOWNLOAD_ID);
    document.getElementById(BAR_ID)?.toggleAttribute("data-open", Boolean(download?.dataset.state));
  }

  // Measure the unfolded card once so placement never shifts it on hover.
  function measureFullHeight(bar) {
    bar.toggleAttribute("data-measure", true);
    bar.toggleAttribute("data-open", true);
    bar.dataset.fullHeight = String(bar.offsetHeight);
    bar.removeAttribute("data-open");
    bar.offsetHeight;
    bar.removeAttribute("data-measure");
  }

  function isBusy() {
    return document.getElementById(BAR_ID)?.hasAttribute("data-busy");
  }

  function showResult(id, result, okLabel) {
    const button = document.getElementById(id);
    if (button) {
      button.dataset.errorCode = result.ok ? "" : result.code || "unknown";
      button.title = result.ok ? ACTIONS[id].title : `${result.code || "error"}: ${result.error}`;
    }
    if (!result.ok) console.warn("ChatCopy:", result.code, result.error);
    setButtonState(id, result.ok ? okLabel : t("stateFailed", result.code || "error"), result.ok ? "ok" : "error", result.ok ? 1800 : 5000);
  }

  async function runDownload() {
    setButtonState(DOWNLOAD_ID, t("stateLoading"), "busy", 0);
    const result = await downloadCurrentConversation({
      adapter: adapterForUrl(location.href),
      url: location.href,
      fetch: window.fetch.bind(window),
      storage: window.localStorage,
      document
    });
    showResult(DOWNLOAD_ID, result, t("stateDownloaded"));
    return result;
  }

  async function runCopy() {
    setButtonState(BUTTON_ID, t("stateLoading"), "busy", 0);
    const result = await copyCurrentConversation({
      adapter: adapterForUrl(location.href),
      url: location.href,
      fetch: window.fetch.bind(window),
      storage: window.localStorage,
      document,
      navigator,
      writeText: async (text) => {
        const response = await chrome.runtime.sendMessage({ type: WRITE_CLIPBOARD_MESSAGE, text });
        if (!response?.ok) throw new CopyError(ErrorCode.CLIPBOARD_FAILED, response?.error || "Could not write to the clipboard.");
      }
    });
    showResult(BUTTON_ID, result, result.action === "download" ? t("stateExportRequested") : t("stateCopied"));
    return result;
  }

  function makeButton(id, run) {
    const { label, title, kind } = ACTIONS[id];
    const button = document.createElement("button");
    button.id = id;
    button.dataset.version = VERSION;
    button.dataset.action = kind;
    button.className = "cgca-action";
    button.type = "button";
    button.textContent = label;
    button.title = title;
    button.addEventListener("click", () => { if (!isBusy()) run(); });
    return button;
  }

  function addButton() {
    if (document.getElementById(BAR_ID) || !adapterForUrl(location.href)) return;
    // A 0.7.x script left behind by an extension update owns a bare button.
    document.getElementById(BUTTON_ID)?.remove();
    const bar = document.createElement("div");
    bar.id = BAR_ID;
    bar.className = "cgca-bar";
    bar.dataset.version = VERSION;
    bar.append(makeButton(BUTTON_ID, runCopy));
    if (adapterForUrl(location.href)?.extractConversation) bar.append(makeButton(DOWNLOAD_ID, runDownload));
    document.documentElement.appendChild(bar);
    measureFullHeight(bar);
    resizeObserver.observe(bar);
    schedulePlacement();
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === DOWNLOAD_MESSAGE) {
      runDownload().then(sendResponse);
      return true;
    }
    if (message?.type !== COPY_MESSAGE) return false;
    if (message.nativeGestureHint && adapterForUrl(location.href)?.id === "kimi") {
      setButtonState(BUTTON_ID, t("stateClickToCopy"), "", 5000);
      document.getElementById(BUTTON_ID)?.setAttribute("title", "Click this button to use Kimi's native clipboard copy.");
      sendResponse({ ok: false, code: ErrorCode.CLIPBOARD_FAILED, error: "Kimi's native clipboard copy requires a page click. Click Copy chat." });
      return false;
    }
    if (message.handoff && adapterForUrl(location.href)?.copyNative) {
      // Acknowledge receipt, then let the popup close and return focus before
      // the website's own clipboard / export code runs. The page button keeps
      // displaying the actual result, including native failures.
      void runCopy();
      sendResponse({ accepted: true });
      return false;
    }
    runCopy().then(sendResponse);
    return true;
  });

  addButton();
  new MutationObserver(() => { addButton(); schedulePlacement(); }).observe(document.documentElement, { childList: true, subtree: true });
}
