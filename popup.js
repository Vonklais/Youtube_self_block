const STORAGE_KEY = "youtubeMode";
const DEFAULT_MODE = "allow_all";
const VALID_MODES = new Set(["allow_all", "block_shorts", "block_all"]);

const form = document.querySelector("#mode-form");
const status = document.querySelector("#status");
let statusTimer;

function showStatus(message, isError = false) {
  clearTimeout(statusTimer);
  status.textContent = message;
  status.style.color = isError ? "#d93025" : "#188038";

  statusTimer = setTimeout(() => {
    status.textContent = "";
  }, 1600);
}

async function restoreMode() {
  try {
    const stored = await chrome.storage.local.get(STORAGE_KEY);
    const mode = VALID_MODES.has(stored[STORAGE_KEY])
      ? stored[STORAGE_KEY]
      : DEFAULT_MODE;
    form.elements.mode.value = mode;
  } catch {
    form.elements.mode.value = DEFAULT_MODE;
    showStatus("Could not load the saved mode", true);
  }
}

form.addEventListener("change", async (event) => {
  const mode = event.target.value;

  if (!VALID_MODES.has(mode)) {
    return;
  }

  try {
    await chrome.storage.local.set({ [STORAGE_KEY]: mode });
    showStatus("Mode saved");
  } catch {
    showStatus("Could not save the mode", true);
  }
});

void restoreMode();
