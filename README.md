# YouTube Tab Controller

A Manifest V3 extension for Chromium-based browsers with three access modes:

- **Allow all of YouTube** — the extension does not close any tabs.
- **Block YouTube Shorts only** — closes YouTube URLs whose path starts with `/shorts/`.
- **Block all of YouTube** — closes tabs on `youtube.com`, its subdomains, `youtu.be`, and `youtube-nocookie.com`.

The selected mode is stored locally in the browser. When you change the mode, it is immediately applied to tabs that are already open.

## Installation

1. Extract the ZIP archive.
2. Open `chrome://extensions/` in Chrome or `edge://extensions/` in Edge.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the `youtube-tab-controller` folder that contains `manifest.json`.

Click the extension icon in the browser toolbar to switch between modes. If the icon is hidden, open the extensions menu and pin **YouTube Tab Controller** to the toolbar.

## Files

- `manifest.json` — extension metadata and permissions.
- `background.js` — detects matching URLs and closes blocked tabs.
- `popup.html`, `popup.css`, and `popup.js` — popup interface and mode selection.

## Privacy

The extension does not collect or transmit data. The selected mode is stored only in `chrome.storage.local` in your browser.
