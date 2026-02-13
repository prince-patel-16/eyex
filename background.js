// Background service worker for the extension

// Install event
chrome.runtime.onInstalled.addListener(() => {
  console.log("EyeX Controller installed");

  // Initialize default settings with Night Mode enabled
  chrome.storage.sync.get(["globalSettings", "siteSettings"], (result) => {
    const defaultGlobalSettings = {
      enabled: true,
      defaultPreset: "darkx",
      applyToAllSites: true,
    };

    const existingGlobal = result.globalSettings || {};
    const mergedGlobal = {
      ...defaultGlobalSettings,
      ...existingGlobal,
    };

    const siteSettings = result.siteSettings || {};

    chrome.storage.sync.set({
      globalSettings: mergedGlobal,
      siteSettings,
    });
  });
});

// Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "applyOverlay") {
    // Apply overlay to the active tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: "updateOverlay",
          settings: request.settings,
        });
      }
    });
  } else if (request.action === "toggleExtension") {
    chrome.storage.sync.get(["globalSettings"], (result) => {
      const settings = result.globalSettings || {};
      const nextEnabled = typeof request.enabled === "boolean"
        ? request.enabled
        : !settings.enabled;
      settings.enabled = nextEnabled;
      chrome.storage.sync.set({ globalSettings: settings }, () => {
        // Notify all tabs
        chrome.tabs.query({}, (tabs) => {
          tabs.forEach((tab) => {
            chrome.tabs
              .sendMessage(tab.id, {
                action: "toggleExtension",
                enabled: settings.enabled,
              })
              .catch(() => {
                // Tab might not have content script loaded
              });
          });
        });
      });
    });
  }

  return true;
});
