// Popup logic

// Presets configuration
const PRESETS = {
  none: { color: "#000000", opacity: 0 },
  darkx: { color: "#000000", opacity: 0.5 },
  eyeComfort: { color: "#FFA500", opacity: 0.15 },
  readingMode: { color: "#F5DEB3", opacity: 0.25 },
  nightMode: { color: "#000080", opacity: 0.35 },
  coolBlue: { color: "#4169E1", opacity: 0.2 },
  warmAmber: { color: "#FFBF00", opacity: 0.18 },
};

// DOM elements
let presetGrid;
let presetCards;
let selectedPreset = "none";
let customSettings;
let colorPicker;
let colorText;
let opacitySlider;
let opacityValue;
let previewBox;
let resetBtn;
let container;
let infoText;
let debouncedApply;

let currentDomain = "";
let currentTab = null;

// Initialize
document.addEventListener("DOMContentLoaded", async () => {
  // Get DOM elements
  presetGrid = document.getElementById("presetGrid");
  presetCards = Array.from(document.querySelectorAll(".preset-card"));
  customSettings = document.getElementById("customSettings");
  colorPicker = document.getElementById("colorPicker");
  colorText = document.getElementById("colorText");
  opacitySlider = document.getElementById("opacitySlider");
  opacityValue = document.getElementById("opacityValue");
  previewBox = document.getElementById("previewBox");
  resetBtn = document.getElementById("resetBtn");
  container = document.querySelector(".container");
  infoText = document.getElementById("infoText");
  debouncedApply = debounce(() => applyCurrentSettings(), 200);

  // Get current tab
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  currentTab = tabs[0];

  if (currentTab) {
    const url = new URL(currentTab.url);
    currentDomain = url.hostname;
  }

  // Load settings
  await loadSettings();

  // Event listeners
  presetGrid.addEventListener("click", handlePresetClick);
  colorPicker.addEventListener("input", handleColorChange);
  colorText.addEventListener("input", handleColorTextChange);
  opacitySlider.addEventListener("input", handleOpacityChange);
  resetBtn.addEventListener("click", handleReset);

  // Initial preview update
  updatePreview();
});

// Load settings from storage
async function loadSettings() {
  const result = await chrome.storage.sync.get([
    "globalSettings",
    "siteSettings",
  ]);

  const globalSettings = result.globalSettings || {
    enabled: true,
    defaultPreset: "darkx",
    applyToAllSites: true,
  };
  const siteSettings = result.siteSettings || {};
  const siteSetting = siteSettings[currentDomain];

  // Update container state
  if (!globalSettings.enabled) {
    container.classList.add("disabled");
  } else {
    container.classList.remove("disabled");
  }

  // Set site-specific settings
  if (siteSetting && siteSetting.enabled !== undefined) {
    // Site has explicit settings
    if (siteSetting.enabled) {
      if (siteSetting.preset && siteSetting.preset !== "custom") {
        setPreset(siteSetting.preset, { apply: false, skipNotify: true });
      } else if (siteSetting.custom) {
        colorPicker.value = siteSetting.custom.color;
        colorText.value = siteSetting.custom.color;
        opacitySlider.value = Math.round(siteSetting.custom.opacity * 100);
        opacityValue.textContent = Math.round(siteSetting.custom.opacity * 100) + "%";
        setPreset("custom", { apply: false, skipNotify: true });

      } else {
        setPreset("none", { apply: false, skipNotify: true });
      }
    } else {
      setPreset("none", { apply: false, skipNotify: true });
    }
  } else {
    // No site-specific settings, show global default
    setPreset(globalSettings.defaultPreset || "darkx", {
      apply: false,
      skipNotify: true,
    });

    // Update the info text to show default is being used
    if (infoText) {
      infoText.textContent = "Using default DarkX for all sites";
    }
  }

  updatePreview();
}


// Handle preset click
function handlePresetClick(event) {
  const card = event.target.closest(".preset-card");
  if (!card) return;
  const preset = card.dataset.preset;
  if (!preset) return;
  setPreset(preset);
}

function setPreset(preset, options = {}) {
  const { apply = true, skipNotify = false } = options;
  selectedPreset = preset;

  presetCards.forEach((card) => {
    card.classList.toggle("active", card.dataset.preset === preset);
  });

  if (preset === "custom") {
    customSettings.style.display = "block";
  } else {
    customSettings.style.display = "none";

    if (preset !== "none" && PRESETS[preset]) {
      const presetData = PRESETS[preset];
      colorPicker.value = presetData.color;
      colorText.value = presetData.color;
      opacitySlider.value = Math.round(presetData.opacity * 100);
      opacityValue.textContent = Math.round(presetData.opacity * 100) + "%";
    }
  }

  updatePresetSwatches();
  updatePreview();

  if (apply) {
    applyCurrentSettings({ notify: !skipNotify });
  }
}

// Handle color picker change
function handleColorChange() {
  colorText.value = colorPicker.value.toUpperCase();
  updatePreview();
  if (selectedPreset === "custom") {
    debouncedApply();
  }
}

// Handle color text input change
function handleColorTextChange() {
  let value = colorText.value.trim();

  // Add # if missing
  if (!value.startsWith("#")) {
    value = "#" + value;
  }

  // Validate hex color
  if (/^#[0-9A-F]{6}$/i.test(value)) {
    colorPicker.value = value;
    colorText.value = value.toUpperCase();
    updatePreview();
    if (selectedPreset === "custom") {
      debouncedApply();
    }
  }
}

// Handle opacity slider change
function handleOpacityChange() {
  const value = opacitySlider.value;
  opacityValue.textContent = value + "%";
  updatePreview();
  if (selectedPreset === "custom") {
    debouncedApply();
  }
}

// Update preview
function updatePreview() {
  let color, opacity;

  const preset = selectedPreset;

  if (preset === "none") {
    previewBox.style.setProperty("--overlay-color", "transparent");
    previewBox.querySelector("::before")?.remove();
    return;
  }

  if (preset === "custom" || customSettings.style.display === "block") {
    color = colorPicker.value;
    opacity = opacitySlider.value / 100;
  } else if (PRESETS[preset]) {
    color = PRESETS[preset].color;
    opacity = PRESETS[preset].opacity;
  } else {
    previewBox.style.setProperty("--overlay-color", "transparent");
    return;
  }

  // Convert hex to rgba
  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);
  const bgColor = `rgba(${r}, ${g}, ${b}, ${opacity})`;

  previewBox.style.setProperty(
    "background",
    `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
  );

  // Create overlay effect using ::before pseudo-element via style
  const styleSheet = document.styleSheets[0];
  const rules = Array.from(styleSheet.cssRules);
  const beforeRule = rules.find(
    (rule) => rule.selectorText === ".preview-box::before",
  );

  if (beforeRule) {
    beforeRule.style.backgroundColor = bgColor;
  }
}

async function applyCurrentSettings({ notify = true } = {}) {
  if (selectedPreset === "none") {
    // Disable overlay for this site explicitly
    const result = await chrome.storage.sync.get(["siteSettings"]);
    const siteSettings = result.siteSettings || {};
    siteSettings[currentDomain] = { enabled: false };
    await chrome.storage.sync.set({ siteSettings });

    // Send message to content script
    chrome.tabs.sendMessage(currentTab.id, {
      action: "removeOverlay",
    });
    if (notify) {
      showNotification("Overlay removed for this site");
    }
    return;
  }

  const preset = selectedPreset;
  let settings = {};

  if (preset === "custom") {
    settings = {
      enabled: true,
      preset: "custom",
      custom: {
        color: colorPicker.value,
        opacity: opacitySlider.value / 100,
      },
    };
  } else {
    settings = {
      enabled: true,
      preset: preset,
    };
  }

  // Save to storage
  const result = await chrome.storage.sync.get(["siteSettings"]);
  const siteSettings = result.siteSettings || {};
  siteSettings[currentDomain] = settings;
  await chrome.storage.sync.set({ siteSettings });

  // Apply to current tab
  let overlaySettings;
  if (preset === "custom") {
    overlaySettings = settings.custom;
  } else {
    overlaySettings = PRESETS[preset];
  }

  chrome.tabs.sendMessage(currentTab.id, {
    action: "updateOverlay",
    settings: overlaySettings,
  });

  if (notify) {
    showNotification("Overlay applied!");
  }
}

// Handle reset button
async function handleReset() {
  // Remove settings for this site
  const result = await chrome.storage.sync.get(["siteSettings"]);
  const siteSettings = result.siteSettings || {};
  delete siteSettings[currentDomain];
  await chrome.storage.sync.set({ siteSettings });

  // Reset UI
  setPreset("none", { apply: false, skipNotify: true });
  customSettings.style.display = "none";

  // Remove overlay
  chrome.tabs.sendMessage(currentTab.id, {
    action: "removeOverlay",
  });

  updatePreview();
  showNotification("Settings reset for this site");
}

// Show notification
function showNotification(message) {
  if (!infoText) return;
  const previous = infoText.textContent;
  infoText.textContent = message;
  infoText.style.color = "#34a853";

  setTimeout(() => {
    infoText.textContent = previous || "Changes apply only to the current site";
    infoText.style.color = "";
  }, 1500);
}

function updatePresetSwatches() {
  presetCards.forEach((card) => {
    const preset = card.dataset.preset;
    const preview = card.querySelector(".preset-preview");
    if (!preview) return;

    if (preset === "custom") {
      const color = colorPicker.value;
      const opacity = opacitySlider.value / 100;
      preview.style.setProperty(
        "--overlay-color",
        toRgba(color, opacity),
      );
      return;
    }

    if (preset === "none") {
      preview.style.setProperty("--overlay-color", "transparent");
      return;
    }

    const presetData = PRESETS[preset];
    if (!presetData) return;
    preview.style.setProperty(
      "--overlay-color",
      toRgba(presetData.color, presetData.opacity),
    );
  });
}

function toRgba(color, opacity) {
  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function debounce(fn, wait) {
  let timerId;
  return (...args) => {
    if (timerId) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => fn(...args), wait);
  };
}
