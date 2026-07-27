const STORAGE_KEY = "youtubeMode";

const MODES = Object.freeze({
  ALLOW_ALL: "allow_all",
  BLOCK_SHORTS: "block_shorts",
  BLOCK_ALL: "block_all"
});

const VALID_MODES = new Set(Object.values(MODES));

function isYouTubeHost(hostname) {
  const host = hostname.toLowerCase();

  return (
    host === "youtube.com" ||
    host.endsWith(".youtube.com") ||
    host === "youtu.be" ||
    host.endsWith(".youtu.be") ||
    host === "youtube-nocookie.com" ||
    host.endsWith(".youtube-nocookie.com")
  );
}

function isShortsUrl(parsedUrl) {
  const host = parsedUrl.hostname.toLowerCase();
  const isYouTubeDomain = host === "youtube.com" || host.endsWith(".youtube.com");

  return isYouTubeDomain && /^\/shorts(?:\/|$)/i.test(parsedUrl.pathname);
}

function shouldCloseUrl(url, mode) {
  if (!url || mode === MODES.ALLOW_ALL) {
    return false;
  }

  try {
    const parsedUrl = new URL(url);

    if (!isYouTubeHost(parsedUrl.hostname)) {
      return false;
    }

    if (mode === MODES.BLOCK_ALL) {
      return true;
    }

    return mode === MODES.BLOCK_SHORTS && isShortsUrl(parsedUrl);
  } catch {
    return false;
  }
}

async function getMode() {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  const mode = stored[STORAGE_KEY];

  return VALID_MODES.has(mode) ? mode : MODES.ALLOW_ALL;
}

async function closeTabIfNeeded(tabId, url, knownMode) {
  if (typeof tabId !== "number") {
    return;
  }

  const mode = knownMode ?? await getMode();

  if (!shouldCloseUrl(url, mode)) {
    return;
  }

  try {
    await chrome.tabs.remove(tabId);
  } catch {
    // The tab may already have been closed by the user or another event.
  }
}

async function applyModeToOpenTabs(mode) {
  const tabs = await chrome.tabs.query({});

  await Promise.all(
    tabs.map((tab) => closeTabIfNeeded(tab.id, tab.pendingUrl || tab.url, mode))
  );
}

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get(STORAGE_KEY);

  if (!VALID_MODES.has(stored[STORAGE_KEY])) {
    await chrome.storage.local.set({ [STORAGE_KEY]: MODES.ALLOW_ALL });
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  const url = changeInfo.url || tab.pendingUrl || tab.url;
  void closeTabIfNeeded(tabId, url);
});

chrome.tabs.onCreated.addListener((tab) => {
  void closeTabIfNeeded(tab.id, tab.pendingUrl || tab.url);
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local" || !changes[STORAGE_KEY]) {
    return;
  }

  const mode = changes[STORAGE_KEY].newValue;

  if (VALID_MODES.has(mode)) {
    void applyModeToOpenTabs(mode);
  }
});
