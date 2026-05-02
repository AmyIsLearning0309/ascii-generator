const controls = {
  flowRoot: document.querySelector("#flowRoot"),
  screens: [...document.querySelectorAll(".screen")],
  nameKeyboard: document.querySelector("#nameKeyboard"),
  nameDisplay: document.querySelector("#nameDisplay"),
  greetingTitle: document.querySelector("#greetingTitle"),
  smsNumber: document.querySelector("#smsNumber"),
  smsNumberMirror: document.querySelector("#smsNumberMirror"),
  smsNumberPanel: document.querySelector("#smsNumberPanel"),
  smsStatus: document.querySelector("#smsStatus"),
  smsStatusPanel: document.querySelector("#smsStatusPanel"),
  smsPreview: document.querySelector("#smsPreview"),
  optionCards: document.querySelector("#onlineOptionCards"),
  outputWidth: document.querySelector("#outputWidth"),
  outputWidthValue: document.querySelector("#outputWidthValue"),
  artifactContrast: document.querySelector("#artifactContrast"),
  artifactContrastValue: document.querySelector("#artifactContrastValue"),
  invertColors: document.querySelector("#invertColors"),
  charsetCycleBtn: document.querySelector("#charsetCycleBtn"),
  charsetPresetLabel: document.querySelector("#charsetPresetLabel"),
  viewModeBtn: document.querySelector("#viewModeBtn"),
  downloadBtn: document.querySelector("#downloadBtn"),
  backToOptionsBtn: document.querySelector("#backToOptionsBtn"),
  asciiOutput: document.querySelector("#asciiOutput"),
  matchMeta: document.querySelector("#matchMeta"),
  llmMeta: document.querySelector("#llmMeta"),
  editorFocusLegend: document.querySelector("#editorFocusLegend"),
};

const FLOW_ORDER = [
  "welcome",
  "nameInput",
  "greetingGuide",
  "loading",
  "optionSelect",
  "editor",
  "printing",
  "complete",
];

const ONLINE_OPTION_COUNT = 4;
const FALLBACK_CHARSET = " .,:;irsXA253hMHGS#9B&@";
const SOURCE_DENSITY_RAMP =
  " .'`^\",:;Il!i~+_-?][}{1)(|\\/*tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
const CHARSET_PRESETS = {
  standard: " .,:;irsXA253hMHGS#9B&@",
  minimal: " .:-=+*#%@",
  blocks: " ░▒▓█",
};
const NAME_KEYS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

let currentScreen = "welcome";
let activeRequestId = 0;
let activeSms = null;
let pollTimer = null;
let currentAscii = "";
let onlineChoices = [];
let selectedOnlineChoiceIndex = 0;
let lastKeyword = "n/a";
let lastSource = "n/a";
let showOriginalOnlineArtifact = true;
let activeCharsetPreset = "standard";
let typedName = "";
let nameKeyboardIndex = 0;
let optionCursor = 0;
let editorCursor = 0;
let printingTimer = null;
let autoProcessingStarted = false;
let greetingEnteredAt = 0;
const GREETING_MIN_VIEW_MS = 1800;

const CHARSET_CYCLE_ORDER = ["standard", "minimal", "blocks"];

const EDITOR_SLOT_LABELS = [
  "Output width",
  "Contrast",
  "Invert colors",
  "Original / styled",
  "Character set",
  "Download .txt",
  "Back to artwork options",
];
/** Set when user reaches name entry; only SMS with received_at >= this count for this run. */
let sessionStartedAt = 0;
let previousSessionSmsRaw = "";

function smsReceivedAtMs(sms) {
  if (!sms?.received_at) return 0;
  const t = Date.parse(sms.received_at);
  return Number.isNaN(t) ? 0 : t;
}

function isSmsInCurrentSession(sms) {
  if (!sessionStartedAt || !String(sms?.raw_text || "").trim()) return false;
  return smsReceivedAtMs(sms) >= sessionStartedAt;
}

function getSessionSms() {
  return isSmsInCurrentSession(activeSms) ? activeSms : null;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function hashText(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function fileSafeName(rawName) {
  const cleaned = String(rawName || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "ascii-art";
}

function setScreen(screen) {
  currentScreen = screen;
  controls.flowRoot.dataset.screen = screen;
  controls.screens.forEach((node) => {
    node.classList.toggle("is-active", node.dataset.screen === screen);
  });
  if (screen === "welcome") {
    sessionStartedAt = 0;
    previousSessionSmsRaw = "";
  }
  if (screen === "nameInput") {
    sessionStartedAt = Date.now();
    previousSessionSmsRaw = "";
    renderNameKeyboard();
  }
  if (screen === "optionSelect") renderOptionCards();
  if (screen === "editor") {
    editorCursor = 0;
  }
  if (screen === "greetingGuide") {
    autoProcessingStarted = false;
    greetingEnteredAt = Date.now();
  }
  renderEditorFocus();
}

function maybeAutoStartFromGreeting() {
  if (currentScreen !== "greetingGuide" || autoProcessingStarted || !getSessionSms()?.raw_text) return;
  const elapsed = Date.now() - greetingEnteredAt;
  if (elapsed >= GREETING_MIN_VIEW_MS) {
    autoProcessingStarted = true;
    setScreen("loading");
    generateAsciiFromLatestSms();
    return;
  }
  window.setTimeout(() => {
    maybeAutoStartFromGreeting();
  }, GREETING_MIN_VIEW_MS - elapsed);
}

function nextScreen() {
  const idx = FLOW_ORDER.indexOf(currentScreen);
  if (idx < 0 || idx >= FLOW_ORDER.length - 1) return;
  setScreen(FLOW_ORDER[idx + 1]);
}

function updateValueLabels() {
  controls.outputWidthValue.textContent = controls.outputWidth.value;
  controls.artifactContrastValue.textContent = `${controls.artifactContrast.value}%`;
}

function updateLlmMeta(keyword, source) {
  lastKeyword = keyword || "n/a";
  lastSource = source || "n/a";
  controls.llmMeta.textContent = `LLM keyword: ${lastKeyword} | Source: ${lastSource}`;
}

function updateMatchMeta(text) {
  controls.matchMeta.textContent = text;
}

function updateSmsDisplay() {
  const toNumber = activeSms?.to_number || "set TWILIO_PHONE_NUMBER in .env";
  const effective = sessionStartedAt ? getSessionSms() : activeSms?.raw_text ? activeSms : null;
  const status = !effective?.raw_text
    ? sessionStartedAt
      ? "Waiting for SMS sent after you started this session..."
      : "Waiting for incoming SMS..."
    : `${effective.from_number ? `From ${effective.from_number}` : "From unknown sender"}${
        effective.received_at ? ` at ${effective.received_at}` : ""
      }`;
  controls.smsNumber.textContent = toNumber;
  controls.smsNumberMirror.textContent = toNumber;
  controls.smsNumberPanel.textContent = toNumber;
  controls.smsStatus.textContent = status;
  controls.smsStatusPanel.textContent = status;
  controls.smsPreview.textContent =
    effective?.raw_text ||
    (sessionStartedAt ? "No new SMS for this session yet. Forward or send after you began entering your name." : "No SMS text received yet.");
}

function updateGreeting() {
  controls.greetingTitle.textContent = typedName ? `Hi, ${typedName}.` : "Hi there!";
}

function renderNameDisplay() {
  controls.nameDisplay.textContent = typedName || "_";
}

function nameKeys() {
  return [...NAME_KEYS.split("")];
}

function renderNameKeyboard() {
  const keys = nameKeys();
  controls.nameKeyboard.innerHTML = "";
  const total = keys.length;
  keys.forEach((key, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "key-cell";
    if (idx === nameKeyboardIndex) btn.classList.add("is-focused");
    const angle = (360 / total) * idx - 90;
    const label = document.createElement("span");
    label.className = "key-label";
    label.textContent = key;
    btn.style.setProperty("--angle", `${angle}deg`);
    btn.appendChild(label);
    controls.nameKeyboard.appendChild(btn);
  });
  renderNameDisplay();
}

function applyNameKeySelection() {
  const key = nameKeys()[nameKeyboardIndex];
  if (typedName.length < 14) {
    typedName += key;
  }
  renderNameKeyboard();
}

function deleteNameChar() {
  typedName = typedName.slice(0, -1);
  renderNameKeyboard();
}

function moveNameCursor(delta) {
  const keys = nameKeys();
  if (!keys.length) return;
  let nextIndex = nameKeyboardIndex + delta;
  while (nextIndex < 0) {
    nextIndex += keys.length;
  }
  nextIndex %= keys.length;
  nameKeyboardIndex = nextIndex;
  renderNameKeyboard();
}

function getAsciiDimensions(ascii) {
  const lines = ascii.trimEnd().split("\n");
  return { width: lines.reduce((m, line) => Math.max(m, line.length), 0), height: lines.length };
}

function normalizeAsciiCandidate(block) {
  const normalized = String(block || "")
    .replace(/\r/g, "")
    .replace(/\t/g, "  ")
    .split("\n")
    .map((line) => line.replace(/\s+$/g, ""))
    .join("\n")
    .trim();
  return normalized ? `${normalized}\n` : "";
}

function isMirrorBlockedBody(body) {
  return /captcha|checking the site connection|connection security|authorized to access/i.test(body);
}

function isArtNoiseLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (/^(title|url source):/i.test(trimmed)) return true;
  if (/^#\s/.test(trimmed) && /Christopher Johnson|Search/i.test(trimmed)) return true;
  if (/^☰|^copy invert/i.test(trimmed)) return true;
  if (/^\*\s+\[/.test(trimmed)) return true;
  if (/^©\s*\d{4}/.test(trimmed)) return true;
  if (/^Christopher$|^Johnson$/i.test(trimmed)) return true;
  if (/asciiart\.website\/images\//i.test(trimmed)) return true;
  return false;
}

function extractAsciiFromArtPageMarkdown(body) {
  if (isMirrorBlockedBody(body)) return "";
  const beforeDetails = String(body).split(/##\s*Details\b/i)[0];
  const chunks = beforeDetails.split(/\n{3,}/);
  let best = "";
  let bestHeight = 0;
  for (const chunk of chunks) {
    const cleaned = chunk
      .split("\n")
      .filter((line) => !isArtNoiseLine(line))
      .join("\n")
      .trim();
    const candidate = normalizeAsciiCandidate(cleaned);
    if (!candidate) continue;
    const dim = getAsciiDimensions(candidate);
    if (dim.width < 4 || dim.height < 2) continue;
    if (dim.height > bestHeight) {
      best = candidate;
      bestHeight = dim.height;
    }
  }
  return best;
}

function extractArtIdsFromSearchPage(body) {
  const ids = new Set();
  const pattern = /asciiart\.website\/art\/(\d+)/gi;
  let match = pattern.exec(body);
  while (match) {
    ids.add(Number(match[1]));
    match = pattern.exec(body);
  }
  return [...ids];
}

function parseListedDimensions(artBody) {
  const match = String(artBody || "").match(/\*\*Dimensions:\*\*\s*(\d+)\s*[x×]\s*(\d+)/i);
  if (!match) return null;
  return { width: Number(match[1]), height: Number(match[2]) };
}

async function resolveKeywordViaLLM(rawText, avoidKeywords = []) {
  const response = await fetch("/api/keyword", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: rawText, avoid_keywords: avoidKeywords }),
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || `Keyword API failed (${response.status})`);
  }
  const payload = await response.json();
  return String(payload.keyword || "").trim().toLowerCase();
}

async function resolveDistinctKeyword(rawText, usedKeywords, requestId) {
  const maxKeywordRegens = 3;
  for (let i = 0; i < maxKeywordRegens; i += 1) {
    const keyword = await resolveKeywordViaLLM(rawText, usedKeywords);
    if (requestId !== activeRequestId) {
      return "";
    }
    if (keyword && !usedKeywords.includes(keyword)) {
      return keyword;
    }
    if (keyword) {
      usedKeywords.push(keyword);
    }
  }
  throw new Error("LLM could not provide a new related keyword");
}

async function fetchOnlineAscii(keyword, requestId) {
  const encoded = encodeURIComponent(keyword);
  const searchUrl = `https://r.jina.ai/http://asciiart.website/search.php?q=${encoded}&sort_by=random`;
  const searchResponse = await fetch(searchUrl, { cache: "no-store" });
  if (!searchResponse.ok) throw new Error(`Online search failed (${searchResponse.status})`);
  const searchBody = await searchResponse.text();
  if (requestId !== activeRequestId) return null;
  if (isMirrorBlockedBody(searchBody)) throw new Error("Online search blocked by CAPTCHA/security");

  const artIds = extractArtIdsFromSearchPage(searchBody);
  if (!artIds.length) throw new Error("No artwork links found");
  const ordered = [...artIds]
    .sort((a, b) => hashText(`${keyword}:${a}`) - hashText(`${keyword}:${b}`))
    .slice(0, 14);

  const choices = [];
  for (const artId of ordered) {
    if (requestId !== activeRequestId) return null;
    const artRes = await fetch(`https://r.jina.ai/http://asciiart.website/art/${artId}`, { cache: "no-store" });
    if (!artRes.ok) continue;
    const artBody = await artRes.text();
    const ascii = extractAsciiFromArtPageMarkdown(artBody);
    if (!ascii) continue;
    const listed = parseListedDimensions(artBody);
    const computed = getAsciiDimensions(ascii);
    const dims = listed || computed;
    choices.push({
      artId,
      ascii,
      width: dims.width,
      height: dims.height,
      sourceUrl: `https://asciiart.website/art/${artId}`,
    });
    if (choices.length >= ONLINE_OPTION_COUNT) break;
  }
  if (!choices.length) throw new Error("No parsable online ASCII options found");
  return choices;
}

function charDensity(ch) {
  if (ch === " ") return 0;
  const idx = SOURCE_DENSITY_RAMP.indexOf(ch);
  if (idx >= 0) return idx / Math.max(1, SOURCE_DENSITY_RAMP.length - 1);
  if (/[A-Za-z0-9]/.test(ch)) return 0.6;
  return 0.8;
}

function regenerateAscii(ascii, { outputWidth, contrastPercent, characterSet, invert }) {
  const charset = characterSet.length ? characterSet : FALLBACK_CHARSET;
  const lines = ascii.trimEnd().split("\n");
  const sourceWidth = lines.reduce((m, line) => Math.max(m, line.length), 0);
  const sourceHeight = lines.length;
  const effectiveContrast = Math.exp(((contrastPercent - 100) / 100) * 0.6);
  const matrix = lines.map((line) => {
    const row = [];
    for (let i = 0; i < sourceWidth; i += 1) row.push(charDensity(line[i] || " "));
    return row;
  });

  const targetWidth = Math.max(20, outputWidth);
  const targetHeight = Math.max(8, Math.round((sourceHeight / Math.max(sourceWidth, 1)) * targetWidth));
  const xScale = sourceWidth / targetWidth;
  const yScale = sourceHeight / targetHeight;

  let out = "";
  for (let y = 0; y < targetHeight; y += 1) {
    let line = "";
    for (let x = 0; x < targetWidth; x += 1) {
      const x0 = Math.floor(x * xScale);
      const x1 = Math.max(x0 + 1, Math.floor((x + 1) * xScale));
      const y0 = Math.floor(y * yScale);
      const y1 = Math.max(y0 + 1, Math.floor((y + 1) * yScale));
      let sum = 0;
      let count = 0;
      for (let yy = y0; yy < y1; yy += 1) {
        for (let xx = x0; xx < x1; xx += 1) {
          sum += matrix[yy]?.[xx] || 0;
          count += 1;
        }
      }
      let value = sum / Math.max(count, 1);
      value = clamp((value - 0.5) * effectiveContrast + 0.5, 0, 1);
      if (invert) value = 1 - value;
      const idx = clamp(Math.round(value * (charset.length - 1)), 0, charset.length - 1);
      line += charset[idx];
    }
    out += `${line}\n`;
  }
  return out;
}

function syncControlsToChoice(choice) {
  const min = Number(controls.outputWidth.min || 20);
  const max = Number(controls.outputWidth.max || 260);
  controls.outputWidth.value = String(clamp(choice.width, min, max));
  controls.artifactContrast.value = "100";
  controls.invertColors.checked = false;
  activeCharsetPreset = "standard";
  updateValueLabels();
  updateCharsetUi();
}

function cycleCharset(delta) {
  const len = CHARSET_CYCLE_ORDER.length;
  let i = CHARSET_CYCLE_ORDER.indexOf(activeCharsetPreset);
  if (i < 0) i = 0;
  activeCharsetPreset = CHARSET_CYCLE_ORDER[(i + delta + len * 10) % len];
  updateCharsetUi();
  showOriginalOnlineArtifact = false;
  renderSelectedArtifact();
}

function updateCharsetUi() {
  if (!controls.charsetPresetLabel) return;
  const names = { standard: "Standard", minimal: "Minimal", blocks: "Blocks" };
  controls.charsetPresetLabel.textContent = names[activeCharsetPreset] || activeCharsetPreset;
}

function renderSelectedArtifact() {
  const choice = onlineChoices[selectedOnlineChoiceIndex];
  if (!choice) return;
  currentAscii = showOriginalOnlineArtifact
    ? choice.ascii
    : regenerateAscii(choice.ascii, {
        outputWidth: Number(controls.outputWidth.value),
        contrastPercent: Number(controls.artifactContrast.value),
        characterSet: CHARSET_PRESETS[activeCharsetPreset] || FALLBACK_CHARSET,
        invert: controls.invertColors.checked,
      });
  controls.asciiOutput.textContent = currentAscii;
  controls.viewModeBtn.textContent = showOriginalOnlineArtifact ? "Switch to Styled" : "Switch to Original";
}

function renderOptionCards() {
  controls.optionCards.innerHTML = "";
  if (!onlineChoices.length) {
    controls.optionCards.innerHTML = '<p class="subtitle">No options yet.</p>';
    return;
  }
  onlineChoices.forEach((choice, idx) => {
    const card = document.createElement("article");
    card.className = "option-card";
    if (idx === optionCursor) card.classList.add("is-focused");
    if (idx === selectedOnlineChoiceIndex) card.classList.add("is-selected");
    card.innerHTML =
      `<h3>Option ${idx + 1}</h3>` +
      `<p>${choice.width}x${choice.height} | Art #${choice.artId}</p>` +
      `<pre>${choice.ascii.split("\n").slice(0, 20).join("\n")}</pre>`;
    controls.optionCards.appendChild(card);
  });
}

function moveOptionCursor(step) {
  if (!onlineChoices.length) return;
  optionCursor = (optionCursor + step + onlineChoices.length) % onlineChoices.length;
  renderOptionCards();
}

function downloadTxt() {
  if (!currentAscii.trim()) return;
  const blob = new Blob([currentAscii], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  const filePrefix = fileSafeName(typedName);
  link.href = URL.createObjectURL(blob);
  link.download = `${filePrefix}-archived-conversation.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

function editorFocusables() {
  return [
    controls.outputWidth,
    controls.artifactContrast,
    controls.invertColors,
    controls.viewModeBtn,
    controls.charsetCycleBtn,
    controls.downloadBtn,
    controls.backToOptionsBtn,
  ];
}

function backToOptionSelect() {
  setScreen("optionSelect");
  renderOptionCards();
}

function editorSlotElements() {
  const root = document.querySelector("#editorSlotsRoot");
  return root ? [...root.querySelectorAll(".editor-slot")] : [];
}

function renderEditorFocus() {
  const slots = editorSlotElements();
  const focusables = editorFocusables();
  if (currentScreen !== "editor") {
    slots.forEach((slot) => slot.classList.remove("is-kbd-active"));
    focusables.forEach((el) => el.classList.remove("kbd-focus"));
    if (controls.editorFocusLegend) controls.editorFocusLegend.textContent = "";
    return;
  }
  slots.forEach((slot, idx) => {
    slot.classList.toggle("is-kbd-active", idx === editorCursor);
  });
  focusables.forEach((el, idx) => {
    el.classList.toggle("kbd-focus", idx === editorCursor);
  });
  if (controls.editorFocusLegend) {
    const total = focusables.length;
    const label = EDITOR_SLOT_LABELS[editorCursor] || "";
    let hint = "Space activates";
    if (editorCursor <= 1) hint = "← / → adjusts · Space nudges up";
    else if (editorCursor === 2) hint = "← / → toggles invert · Space toggles";
    else if (editorCursor === 3) hint = "Space toggles original vs styled";
    else if (editorCursor === 4) hint = "← / → cycles charset · Space cycles";
    else if (editorCursor === 6) hint = "Space activates · Esc also goes back";
    controls.editorFocusLegend.textContent = `Selected: ${label} (${editorCursor + 1}/${total}) · ${hint}`;
  }
}

function editorAdjust(direction) {
  const focused = editorFocusables()[editorCursor];
  if (!focused) return;
  if (focused === controls.outputWidth || focused === controls.artifactContrast) {
    const step = focused === controls.outputWidth ? 2 : 5;
    const min = Number(focused.min);
    const max = Number(focused.max);
    const next = clamp(Number(focused.value) + direction * step, min, max);
    focused.value = String(next);
    showOriginalOnlineArtifact = false;
    updateValueLabels();
    renderSelectedArtifact();
  } else if (focused === controls.invertColors) {
    controls.invertColors.checked = direction > 0 ? !controls.invertColors.checked : controls.invertColors.checked;
    showOriginalOnlineArtifact = false;
    renderSelectedArtifact();
  } else if (focused === controls.charsetCycleBtn) {
    cycleCharset(direction < 0 ? -1 : 1);
  }
}

function editorActivate() {
  const focused = editorFocusables()[editorCursor];
  if (!focused) return;
  if (focused === controls.outputWidth || focused === controls.artifactContrast) {
    editorAdjust(1);
    return;
  }
  if (focused === controls.viewModeBtn) {
    showOriginalOnlineArtifact = !showOriginalOnlineArtifact;
    renderSelectedArtifact();
  } else if (focused === controls.charsetCycleBtn) {
    cycleCharset(1);
  } else if (focused === controls.downloadBtn) {
    downloadAndPrint();
  } else if (focused === controls.backToOptionsBtn) {
    backToOptionSelect();
  } else if (focused === controls.invertColors) {
    controls.invertColors.checked = !controls.invertColors.checked;
    showOriginalOnlineArtifact = false;
    renderSelectedArtifact();
  }
}

async function generateAsciiFromLatestSms() {
  const requestId = ++activeRequestId;
  const sessionSms = getSessionSms();
  const text = String(sessionSms?.raw_text || "").trim();
  if (!text) {
    updateMatchMeta("No SMS received for this session yet (after you started entering your name).");
    autoProcessingStarted = false;
    greetingEnteredAt = Date.now();
    setScreen("greetingGuide");
    return;
  }
  try {
    const triedKeywords = [];
    const maxAttempts = 3;
    let resolved = false;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      updateMatchMeta(`Analyzing SMS with LLM (attempt ${attempt}/${maxAttempts})...`);
      const keyword = await resolveDistinctKeyword(text, triedKeywords, requestId);
      if (requestId !== activeRequestId) return;
      triedKeywords.push(keyword);
      updateLlmMeta(keyword, "online (llm)");
      updateMatchMeta(`Searching online ASCII for "${keyword}" (attempt ${attempt}/${maxAttempts})...`);

      try {
        const options = await fetchOnlineAscii(keyword, requestId);
        if (!options || requestId !== activeRequestId) return;
        onlineChoices = options;
        selectedOnlineChoiceIndex = 0;
        optionCursor = 0;
        syncControlsToChoice(onlineChoices[0]);
        showOriginalOnlineArtifact = true;
        renderSelectedArtifact();
        renderOptionCards();
        setScreen("optionSelect");
        resolved = true;
        break;
      } catch (searchError) {
        if (requestId !== activeRequestId) return;
        const message = searchError instanceof Error ? searchError.message : String(searchError);
        updateMatchMeta(`No match for "${keyword}". Trying related keyword... (${message})`);
      }
    }

    if (!resolved) {
      throw new Error("Could not find online ASCII after trying related keywords");
    }
  } catch (error) {
    updateLlmMeta(lastKeyword, "online failed");
    updateMatchMeta(`Failed: ${error instanceof Error ? error.message : String(error)}`);
    autoProcessingStarted = false;
    greetingEnteredAt = Date.now();
    setScreen("greetingGuide");
  }
}

async function pullLatestSms() {
  try {
    const response = await fetch("/api/latest-message", { cache: "no-store" });
    if (!response.ok) throw new Error(`SMS API failed (${response.status})`);
    const payload = await response.json();
    const msg = payload.message || null;
    const toNumber = payload.phone_number || "set TWILIO_PHONE_NUMBER in .env";
    activeSms = msg
      ? {
          to_number: toNumber,
          from_number: String(msg.from_number || ""),
          received_at: String(msg.received_at || ""),
          raw_text: String(msg.raw_text || ""),
        }
      : { to_number: toNumber, from_number: "", received_at: "", raw_text: "" };
    updateSmsDisplay();

    const effectiveRaw = getSessionSms()?.raw_text || "";
    const receivedNewSessionMessage =
      previousSessionSmsRaw !== effectiveRaw && Boolean(effectiveRaw);
    previousSessionSmsRaw = effectiveRaw;

    if (currentScreen === "greetingGuide" && receivedNewSessionMessage) maybeAutoStartFromGreeting();
  } catch (_error) {
    controls.smsStatus.textContent = "SMS sync failed. Check server/tunnel.";
    controls.smsStatusPanel.textContent = "SMS sync failed. Check server/tunnel.";
  }
}

function startSmsPolling() {
  if (pollTimer) window.clearInterval(pollTimer);
  pullLatestSms();
  pollTimer = window.setInterval(pullLatestSms, 3000);
}

function downloadAndPrint() {
  downloadTxt();
  setScreen("printing");
  if (printingTimer) window.clearTimeout(printingTimer);
  printingTimer = window.setTimeout(() => {
    setScreen("complete");
  }, 5000);
}

function onKeyDown(event) {
  const key = event.key;
  const isArrow = key === "ArrowUp" || key === "ArrowDown" || key === "ArrowLeft" || key === "ArrowRight";
  if (isArrow || key === " " || key === "Enter" || key === "Backspace") event.preventDefault();

  if (currentScreen === "welcome") {
    if (key === " " || key === "Enter") nextScreen();
    return;
  }

  if (currentScreen === "nameInput") {
    if (key === "ArrowLeft") moveNameCursor(-1);
    if (key === "ArrowRight") moveNameCursor(1);
    if (key === "ArrowUp") moveNameCursor(-4);
    if (key === "ArrowDown") moveNameCursor(4);
    if (key === " ") applyNameKeySelection();
    if (key === "Backspace") deleteNameChar();
    if (key === "Enter") {
      updateGreeting();
      nextScreen();
    }
    return;
  }

  if (currentScreen === "greetingGuide") {
    if ((key === " " || key === "Enter") && getSessionSms()?.raw_text && !autoProcessingStarted) maybeAutoStartFromGreeting();
    return;
  }

  if (currentScreen === "optionSelect") {
    if (key === "ArrowLeft" || key === "ArrowUp") moveOptionCursor(-1);
    if (key === "ArrowRight" || key === "ArrowDown") moveOptionCursor(1);
    if (key === " ") {
      selectedOnlineChoiceIndex = optionCursor;
      syncControlsToChoice(onlineChoices[selectedOnlineChoiceIndex]);
      showOriginalOnlineArtifact = true;
      renderSelectedArtifact();
      setScreen("editor");
    }
    return;
  }

  if (currentScreen === "editor") {
    if (key === "Escape") {
      event.preventDefault();
      backToOptionSelect();
      return;
    }
    if (key === "ArrowUp") {
      editorCursor = (editorCursor - 1 + editorFocusables().length) % editorFocusables().length;
      renderEditorFocus();
    }
    if (key === "ArrowDown") {
      editorCursor = (editorCursor + 1) % editorFocusables().length;
      renderEditorFocus();
    }
    if (key === "ArrowLeft") editorAdjust(-1);
    if (key === "ArrowRight") editorAdjust(1);
    if (key === " ") editorActivate();
    if (key === "Enter") downloadAndPrint();
    return;
  }

  if (currentScreen === "complete") {
    if (key === " " || key === "Enter") {
      typedName = "";
      nameKeyboardIndex = 0;
      setScreen("welcome");
      renderNameKeyboard();
    }
  }
}

function bindButtons() {
  controls.viewModeBtn.addEventListener("click", () => {
    showOriginalOnlineArtifact = !showOriginalOnlineArtifact;
    renderSelectedArtifact();
  });
  controls.downloadBtn.addEventListener("click", downloadAndPrint);
  controls.backToOptionsBtn.addEventListener("click", backToOptionSelect);
  controls.charsetCycleBtn.addEventListener("click", () => {
    cycleCharset(1);
  });
  controls.outputWidth.addEventListener("input", () => {
    showOriginalOnlineArtifact = false;
    updateValueLabels();
    renderSelectedArtifact();
  });
  controls.artifactContrast.addEventListener("input", () => {
    showOriginalOnlineArtifact = false;
    updateValueLabels();
    renderSelectedArtifact();
  });
  controls.invertColors.addEventListener("input", () => {
    showOriginalOnlineArtifact = false;
    renderSelectedArtifact();
  });
}

function init() {
  updateValueLabels();
  updateLlmMeta("n/a", "waiting for sms");
  renderNameKeyboard();
  updateGreeting();
  updateCharsetUi();
  startSmsPolling();
  bindButtons();
  setScreen("welcome");
  document.addEventListener("keydown", onKeyDown);
  window.setInterval(maybeAutoStartFromGreeting, 300);
}

init();
