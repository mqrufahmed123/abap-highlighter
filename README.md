# ABAP Syntax Highlighter (SAP WebGUI)

A Google Chrome Extension that adds live syntax highlighting to ABAP code editor textareas inside SAP ITS WebGUI.

## Features

- **Live Syntax Highlighting**: Automatically highlights ABAP code as you type.
- **Key Element Recognition**:
  - **Keywords**: Highlights standard ABAP keywords (e.g., `REPORT`, `DATA`, `IF`, `ENDIF`, `SELECT`, `METHOD`, etc.) in bold blue.
  - **Strings**: Identifies character string literals (`'...'`) in green.
  - **Numbers**: Highlights numeric values in brown.
  - **Comments**: Identifies full-line comments starting with `*` and inline comments starting with `"` in gray italics.
- **Non-Intrusive Overlay**: Uses a synchronized overlay mechanism behind the native textarea. This keeps standard text editing, cursor movement, selection, and scroll behavior intact.
- **Dynamic Activation**: Scans the page dynamically using a `MutationObserver` to automatically bind to textareas when they appear.

---

## File Structure

```
abap-highlighter/
├── manifest.json   # Chrome extension configuration (Manifest V3)
├── content.js      # Core logic for scanning pages, highlighting code, and syncing layers
├── style.css       # Visual themes and highlighting rules
└── .vscode/        # Optional editor configurations
```

---

## Installation & Usage

Since this is an unpacked developer extension, follow these steps to load it into Google Chrome:

1. **Download / Clone** this repository to a local folder on your computer.
2. Open Google Chrome and navigate to:
   ```text
   chrome://extensions/
   ```
3. Enable **Developer mode** using the toggle switch in the top right corner.
4. Click the **Load unpacked** button in the top left.
5. Select the `abap-highlighter` root directory (containing `manifest.json`).
6. Navigate to your SAP ITS WebGUI page, and the extension will automatically highlight ABAP editors!

---

## Customization

### 1. Adding More Target URLs / SAP Servers
By default, the extension matches a specific test SAP system: `https://merida.cob.csuchico.edu:8038/*`. 

To allow the extension to run on your own SAP WebGUI servers:
1. Open [manifest.json](file:///media/maruf/New%20Volume/Projects/abap-highlighter/manifest.json).
2. Add your SAP server URLs/wildcards to the `matches` list under `content_scripts`:
   ```json
   "matches": [
     "https://merida.cob.csuchico.edu:8038/*",
     "https://your-sap-domain-here.com/*"
   ]
   ```
3. Reload the extension from the `chrome://extensions/` page.

### 2. Customizing Keywords
If you want to add or remove ABAP keywords:
1. Open [content.js](file:///media/maruf/New%20Volume/Projects/abap-highlighter/content.js#L6-L21).
2. Edit the list in the `KEYWORDS` array. Keep keywords in uppercase for consistency.
3. Reload the extension in Chrome.

### 3. Customizing Colors / Themes
To customize the syntax highlighting colors:
1. Open [style.css](file:///media/maruf/New%20Volume/Projects/abap-highlighter/style.css#L27-L31).
2. Edit the color values for classes like `.abap-kw` (keywords), `.abap-str` (strings), `.abap-num` (numbers), and `.abap-cmt` (comments).
3. Reload the extension in Chrome.

---

## Technical Details

The extension highlights text dynamically by creating a synchronized `<pre>` element layer styled exactly like the target `<textarea>`. It sets the text color of the original `<textarea>` to transparent (keeping only the caret visible) and renders the colored syntax on the `<pre>` layer directly underneath. It listens for `input`, `scroll`, and window `resize` events to ensure perfect pixel alignment between the input cursor and the highlighted text.
# abap-highlighter
