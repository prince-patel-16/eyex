// Content script that runs on all pages

let overlayElement = null;
let currentSettings = null;
let isEnabled = true;

// Presets
const PRESETS = {
  none: {
    name: "None",
    color: "#000000",
    opacity: 0,
  },
  darkx: {
    name: "DarkX",
    color: "#000000",
    opacity: 0.5,
  },
  eyeComfort: {
    name: "Eye Comfort",
    color: "#FFA500",
    opacity: 0.15,
  },
  readingMode: {
    name: "Reading Mode",
    color: "#F5DEB3",
    opacity: 0.25,
  },
  nightMode: {
    name: "Night Mode",
    color: "#000080",
    opacity: 0.35,
  },
  coolBlue: {
    name: "Cool Blue",
    color: "#4169E1",
    opacity: 0.2,
  },
  warmAmber: {
    name: "Warm Amber",
    color: "#FFBF00",
    opacity: 0.18,
  },
};

// Create overlay element
function createOverlay() {
  if (overlayElement) {
    return overlayElement;
  }

  overlayElement = document.createElement("div");
  overlayElement.id = "web-overlay-extension";
  overlayElement.style.cssText = `
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 100vw !important;
    height: 100vh !important;
    pointer-events: none !important;
    z-index: 2147483647 !important;
    transition: background-color 0.3s ease !important;
    mix-blend-mode: multiply !important;
  `;

  // Insert at the end of body, or wait for body to be available
  if (document.body) {
    document.body.appendChild(overlayElement);
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      document.body.appendChild(overlayElement);
    });
  }

  return overlayElement;
}

// Apply overlay with settings
function applyOverlay(settings) {
  if (!settings || !isEnabled) {
    removeOverlay();
    return;
  }

  currentSettings = settings;

  const overlay = createOverlay();
  const { color, opacity } = settings;

  if (opacity === 0 || !color) {
    overlay.style.backgroundColor = "transparent";
  } else {
    // Convert hex to rgba
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    overlay.style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
}

// Remove overlay
function removeOverlay() {
  if (overlayElement) {
    overlayElement.style.backgroundColor = "transparent";
  }
}

// Get current domain
function getCurrentDomain() {
  return window.location.hostname;
}

// Load settings for current site
function loadSettings() {
  const domain = getCurrentDomain();
  console.log("[EyeX] Loading settings for:", domain);

  chrome.storage.sync.get(["globalSettings", "siteSettings"], (result) => {
    console.log("[EyeX] Storage result:", result);

    const globalSettings = result.globalSettings || {
      enabled: true,
      defaultPreset: "darkx",
      applyToAllSites: true,
    };
    isEnabled = globalSettings.enabled;

    console.log("[EyeX] Global settings:", globalSettings);
    console.log("[EyeX] Extension enabled:", isEnabled);

    const siteSettings = result.siteSettings || {};
    const settings = siteSettings[domain];

    if (settings && settings.enabled !== undefined) {
      console.log("[EyeX] Site-specific settings found:", settings);
      // Site has specific settings
      if (settings.enabled) {
        if (settings.preset && settings.preset !== "custom") {
          console.log("[EyeX] Applying preset:", settings.preset);
          applyOverlay(PRESETS[settings.preset]);
        } else if (settings.custom) {
          console.log(
            "[EyeX] Applying custom settings:",
            settings.custom,
          );
          applyOverlay(settings.custom);
        }
      } else {
        console.log("[EyeX] Site is disabled");
        // Site is explicitly disabled
        removeOverlay();
      }
    } else if (
      isEnabled &&
      globalSettings.applyToAllSites &&
      globalSettings.defaultPreset
    ) {
      console.log(
        "[EyeX] No site settings, applying default:",
        globalSettings.defaultPreset,
      );
      // No site-specific settings, apply default
      if (
        globalSettings.defaultPreset !== "none" &&
        PRESETS[globalSettings.defaultPreset]
      ) {
        console.log("[EyeX] Applying default preset overlay");
        applyOverlay(PRESETS[globalSettings.defaultPreset]);
      }
    } else if (!isEnabled) {
      console.log("[EyeX] Extension is disabled globally");
      removeOverlay();
    } else {
      console.log("[EyeX] No overlay applied (no matching conditions)");
    }
  });
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "updateOverlay") {
    applyOverlay(request.settings);
    sendResponse({ success: true });
  } else if (request.action === "removeOverlay") {
    removeOverlay();
    sendResponse({ success: true });
  } else if (request.action === "toggleExtension") {
    isEnabled = request.enabled;
    if (!isEnabled) {
      removeOverlay();
    } else {
      loadSettings();
    }
    sendResponse({ success: true });
  } else if (request.action === "getCurrentSettings") {
    sendResponse({ settings: currentSettings });
  }

  return true;
});

// Initialize on page load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", loadSettings);
} else {
  loadSettings();
}

// Also check on visibility change (tab switching)
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    loadSettings();
  }
});
