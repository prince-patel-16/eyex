# Quick Installation Guide - EyeX Controller

## What You Got

A complete Chrome extension with all necessary files:

- ✅ Extension manifest and code files
- ✅ Popup interface with controls
- ✅ Custom icons
- ✅ Documentation

## Installation Steps

### 1. Prepare the Extension

- You have the `overlay-extension` folder with all files
- No build process needed - ready to install!

### 2. Install in Chrome

1. **Open Extensions Page**
   - Go to `chrome://extensions/` in Chrome
   - Or: Menu (⋮) → Extensions → Manage Extensions

2. **Enable Developer Mode**
   - Toggle "Developer mode" in the top right corner

3. **Load the Extension**
   - Click "Load unpacked" button
   - Navigate to and select the `overlay-extension` folder
   - Click "Select Folder"

4. **Verify Installation**
   - You should see "EyeX Controller" in your extensions list
   - The extension icon will appear in your toolbar

### 3. Pin the Extension (Optional)

- Click the puzzle piece icon in Chrome toolbar
- Find "EyeX Controller"
- Click the pin icon to keep it visible

## First Use

**Night Mode is automatically enabled on all websites!**

When you install the extension:

- Night Mode overlay will be active on every website by default
- You'll see a subtle blue tint on all pages
- This is perfect for nighttime browsing and reducing eye strain

To customize:

1. Click the extension icon on any website
2. You'll see "Night Mode" is already selected
3. You can:
   - Keep it (do nothing!)
   - Change to a different preset
   - Turn it off for specific sites
   - Create custom colors

## Quick Tips

- **Already Applied**: Night Mode works immediately on all sites
- **Toggle On/Off**: Use the switch at the top of the popup to disable everywhere
- **Per-Site Control**: Uncheck "Enable overlay for this site" to disable on specific sites
- **Try Other Presets**: Each preset has a different color/opacity (Eye Comfort, Reading Mode, etc.)
- **Custom Colors**: Select "Custom" to create your own
- **Reset**: Use "Reset Site" to go back to the default Night Mode

## File Structure

```
overlay-extension/
├── manifest.json          # Extension config
├── background.js          # Background worker
├── content.js            # Overlay logic
├── popup.html            # UI interface
├── popup.css             # UI styling
├── popup.js              # UI logic
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # Full documentation
```

## Troubleshooting

**Extension not loading?**

- Make sure you selected the correct folder
- Check that all files are present
- Try reloading the extension

**Overlay not showing?**

- Enable it for the site (checkbox)
- Make sure opacity isn't 0%
- Refresh the page
- Check the extension is enabled (top toggle)

**Need help?**

- See README.md for detailed documentation
- Check browser console for errors (F12)

---

**You're all set! Enjoy your custom EyeXs! 🎨**
