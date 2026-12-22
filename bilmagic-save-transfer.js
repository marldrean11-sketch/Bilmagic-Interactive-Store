(() => {
  "use strict";

  const oldOrigin = "https://bill-magic-pack-and-ship.vercel.app";
  const newOrigin = "https://bilmagic-pack-and-ship.vercel.app";
  const classicPath = "/bilmagic-classic.html";
  const playPath = "/bilmagic-pack-and-ship.html";
  const careerKey = "bill-magic-career-v1";
  const keybindsKey = "bill-magic-keybinds-v1";
  const characterKey = "bill-magic-character-v1";
  const cameraViewKey = "bill-magic-camera-view-v1";
  const characterIds = ["maya", "rio", "kai", "khem", "king", "dana", "jc"];
  const wardrobeSlots = {
    outfit: ["dock-cobalt", "annex-ember", "stockroom-sage"],
    glove: ["night-grip", "signal-yellow", "ice-grip"]
  };
  const wardrobeIds = Object.values(wardrobeSlots).flat();
  function normalizeWardrobe(value) {
    const unlocked = wardrobeIds.filter(id => Array.isArray(value?.unlocked) && value.unlocked.includes(id));
    const looks = {};
    for (const character of characterIds) {
      for (const [slot, ids] of Object.entries(wardrobeSlots)) {
        const item = value?.looks?.[character]?.[slot];
        if (item === "standard" || ids.includes(item) && unlocked.includes(item)) (looks[character] ??= {})[slot] = item;
      }
    }
    return { unlocked, looks };
  }
  window.bilmagicWardrobe = Object.freeze({ normalize: normalizeWardrobe });
  const transferKey = "bill-magic-domain-transfer-v1";
  const backupHistoryKey = "bill-magic-backup-imports-v1";
  const backupNoticeKey = "bill-magic-backup-notice";
  const backupFormat = "bilmagic-save";
  const maxBackupSize = 8 * 1024 * 1024;
  const fragment = "#bilmagic-save=";
  const classic = "bill-magic-pack-and-ship-";
  // Keep the v1 backup envelope. Extension records fill absent slots only;
  // never replace a different device's existing locker, companions or XP.
  const editionKeys = new Set(['bilmagic-locker-v2','bilmagic-graphics-v2','bilmagic-career-v2','bilmagic-companions-v2']);
  const settings = new Set([
    ...editionKeys,
    "bill-magic-audio-v1", "bill-magic-map-v1", "bill-magic-render-mode-v1",
    "bill-magic-fps-limit-v1", "bill-magic-fullscreen-fps-v1",
    "bill-magic-mouse-sensitivity-v1", "bill-magic-field-of-view-v1", keybindsKey, characterKey, cameraViewKey,
    ...["music", "effects", "theme", "background-motion",
      "time-preset", "custom-time"].map(name => classic + name)
  ]);
  const isCounter = key => key === "bill-magic-five-order-best" ||
    key === classic + "orders-shipped" || /^bill-magic-pack-and-ship-best(?:-[a-z0-9-]+)?$/.test(key);
  const isDaily = key => /^bill-magic-daily-v1-\d{4}-\d{2}-\d{2}$/.test(key);
  const isRecap = key => /^bill-magic-recap-v1-(?:training|contract-(?:rush|sale|night|precision|pets)|free-(?:warehouse|cross-dock|power-annex|mezzanine)|timed-(?:warehouse|cross-dock|power-annex|mezzanine)-[1-9][0-9]{0,4})$/.test(key);
  const isPersonalBest = key => isDaily(key) || isRecap(key);
  const isAward = key => /^bill-magic-pack-and-ship-(?:badge|school-star)-[a-z0-9-]+$/.test(key);
  const isGameKey = key => key.length <= 128 &&
    (key === careerKey || settings.has(key) || isCounter(key) || isAward(key) || isPersonalBest(key));

  const path = [classicPath, playPath].includes(location.pathname) ? location.pathname : "/";

  function readEntries() {
    const entries = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !isGameKey(key)) continue;
      const value = localStorage.getItem(key);
      const pair = [key, value];
      if (validEntry(pair)) entries.push(pair);
    }
    return entries;
  }

  if (location.origin === oldOrigin) {
    let pairs = [];
    let unavailable = false;
    try {
      pairs = readEntries();
    } catch {
      unavailable = true;
    }
    const destination = new URL(path, newOrigin);
    destination.search = location.search;
    destination.hash = fragment + encodeURIComponent(JSON.stringify({ pairs, unavailable }));
    location.replace(destination);
    return;
  }

  const number = (value, max = Number.MAX_SAFE_INTEGER) =>
    Number.isSafeInteger(value) && value >= 0 ? Math.min(max, value) : 0;

  function parseCareer(raw) {
    try {
      const value = JSON.parse(raw);
      return value && typeof value === "object" && !Array.isArray(value) ? value : null;
    } catch {
      return null;
    }
  }

  function validEntry(pair) {
    if (!Array.isArray(pair) || pair.length !== 2) return false;
    const [key, value] = pair;
    const maxLength = editionKeys.has(key) ? 16384 : key === keybindsKey ? 1024 : 400;
    if (typeof key !== "string" || !isGameKey(key) || typeof value !== "string" || value.length > maxLength) return false;
    if (editionKeys.has(key)) return parseCareer(value)?.version === 2;
    if (key === careerKey) return Boolean(parseCareer(value));
    if (key === characterKey) return characterIds.includes(value);
    if (key === cameraViewKey) return value === "first" || value === "third";
    if (isPersonalBest(key)) return Boolean(parseBestRecord(value));
    if (isCounter(key)) return /^\d+$/.test(value) && Number.isSafeInteger(Number(value));
    return !isAward(key) || value === "earned";
  }
  function parseBestRecord(raw) {
    const record = parseCareer(raw);
    if (Number.isSafeInteger(record?.timeMs) && record.timeMs > 0 &&
      Number.isInteger(record.accuracy) && record.accuracy >= 0 && record.accuracy <= 1000) return record;
    return null;
  }

  function mergeCareer(incoming, current) {
    const gear = {};
    for (const key of ["scanner", "flashlight", "tools"]) {
      gear[key] = Math.max(number(current.gear?.[key], 2), number(incoming.gear?.[key], 2));
    }
    const before=normalizeWardrobe(current.wardrobe), backup=normalizeWardrobe(incoming.wardrobe);
    const looks={};
    for(const id of characterIds) looks[id]={...backup.looks[id],...before.looks[id]};
    const wardrobe=normalizeWardrobe({unlocked:[...before.unlocked,...backup.unlocked],looks});
    return JSON.stringify({
      credits: Math.max(number(current.credits, 1_000_000), number(incoming.credits, 1_000_000)),
      cleared: Math.max(number(current.cleared, 9999), number(incoming.cleared, 9999)),
      gear,
      ...(wardrobe.unlocked.length?{wardrobe}:{})
    });
  }

  function mergeEntries(entries, marker, markerValue) {
    const changes = [];
    function add(key, before, value) {
      if (before !== value) changes.push({ key, before, value });
    }
    for (const [key, value] of entries) {
      const existing = localStorage.getItem(key);
      if (key === careerKey) {
        add(key, existing, mergeCareer(parseCareer(value), parseCareer(existing) || {}));
      } else if (isPersonalBest(key)) {
        const incoming = parseBestRecord(value), current = parseBestRecord(existing);
        add(key, existing, JSON.stringify(current ? {
          timeMs: Math.min(current.timeMs, incoming.timeMs),
          accuracy: Math.max(current.accuracy, incoming.accuracy)
        } : { timeMs: incoming.timeMs, accuracy: incoming.accuracy }));
      } else if (isCounter(key)) {
        add(key, existing, String(Math.max(number(Number(existing)), Number(value))));
      } else if (isAward(key) || existing === null) {
        add(key, existing, value);
      }
    }
    add(marker, localStorage.getItem(marker), markerValue);
    const applied = [];
    try {
      for (const change of changes) {
        localStorage.setItem(change.key, change.value);
        applied.push(change);
      }
    } catch (error) {
      for (const { key, before } of applied.reverse()) {
        if (before === null) localStorage.removeItem(key);
        else localStorage.setItem(key, before);
      }
      throw error;
    }
  }

  function importSaves() {
    if (!location.hash.startsWith(fragment)) return "";
    const payload = location.hash.slice(fragment.length);
    history.replaceState(history.state, "", location.pathname + location.search);
    try {
      if (document.referrer && new URL(document.referrer).origin !== oldOrigin) {
        return "Open the old BILMAGIC address to transfer your saves.";
      }
      if (localStorage.getItem(transferKey)) return "Your saved progress was already transferred.";
      const transfer = JSON.parse(decodeURIComponent(payload));
      if (!Array.isArray(transfer?.pairs)) return "The save transfer could not be read.";
      if (transfer.unavailable) return "This browser blocked access to saves on the old address.";

      const entries = new Map(transfer.pairs.filter(validEntry));
      if (!entries.size) return "No saved BILMAGIC progress was found on the old address in this browser.";
      mergeEntries(entries, transferKey, "done");
      return "Saved BILMAGIC progress transferred to this address.";
    } catch {
      return "The save transfer could not finish. Try the old address again in the browser where you played.";
    }
  }

  function readBackupHistory() {
    const stored = localStorage.getItem(backupHistoryKey);
    if (!stored) return [];
    try {
      const ids = JSON.parse(stored);
      return Array.isArray(ids) ? ids.filter(validBackupId) : [];
    } catch {
      return [];
    }
  }

  function validBackupId(id) {
    return typeof id === "string" && /^[a-f0-9]{32}$/.test(id);
  }

  function parseBackup(text) {
    const value = JSON.parse(text);
    if (value?.format !== backupFormat || value.version !== 1 || !validBackupId(value.id) ||
      !Array.isArray(value.entries) || !value.entries.length || !value.entries.every(validEntry)) return null;
    const entries = new Map(value.entries);
    return entries.size === value.entries.length ? { id: value.id, entries } : null;
  }

  function exportBackup() {
    const entries = readEntries();
    if (!entries.length) return false;
    const exportedAt = new Date().toISOString();
    const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), value => value.toString(16).padStart(2, "0")).join("");
    const blob = new Blob([JSON.stringify({ format: backupFormat, version: 1, id, exportedAt, entries }, null, 2)],
      { type: "application/json" });
    if (blob.size > maxBackupSize) throw new RangeError("Backup exceeds the supported file size.");
    const url = URL.createObjectURL(blob);
    const download = document.createElement("a");
    download.href = url;
    download.download = "bilmagic-save-" + exportedAt.slice(0, 10) + ".json";
    document.body.append(download);
    download.click();
    download.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }

  function describeBackup(entries) {
    const parts = [];
    const career = parseCareer(entries.get(careerKey));
    if (career) {
      parts.push(number(career.credits, 1_000_000) + " credits", number(career.cleared, 9999) + " timed shifts cleared");
      for (const [key, label] of [["scanner", "Scanner"], ["flashlight", "Flashlight"], ["tools", "Packing tools"]]) {
        const level = number(career.gear?.[key], 2);
        if (level) parts.push(label + " level " + level);
      }
    }
    const classicEntries = [...entries.keys()].filter(key => key.startsWith(classic)).length;
    if (classicEntries) parts.push(classicEntries + " Classic Packing save " + (classicEntries === 1 ? "entry" : "entries"));
    const dailyEntries = [...entries.keys()].filter(isDaily).length;
    if (dailyEntries) parts.push(dailyEntries + " Daily Manifest " + (dailyEntries === 1 ? "record" : "records"));
    const recapEntries = [...entries.keys()].filter(isRecap).length;
    if (recapEntries) parts.push(recapEntries + " shift recap " + (recapEntries === 1 ? "record" : "records"));
    return parts.length ? parts.join(" · ") : "Game scores and preferences";
  }

  function installSaveMenu() {
    const triggers = document.querySelectorAll("[data-bilmagic-save-menu]");
    if (!triggers.length) return;
    const dialog = document.createElement("dialog");
    dialog.id = "save-data-dialog";
    dialog.setAttribute("aria-labelledby", "save-data-title");
    dialog.innerHTML =
      '<h2 id="save-data-title">Save data</h2>' +
      '<p>Export your progress and upgrades as a JSON backup, then import it in another browser or on another device.</p>' +
      '<div class="save-data-actions"><button type="button" class="button primary" data-export>Export save</button>' +
      '<button type="button" class="button" data-select>Choose backup</button><input type="file" accept=".json,application/json" hidden></div>' +
      '<section data-preview class="save-data-preview" hidden><strong>Backup ready to import</strong><p data-summary></p>' +
      '<p>Import keeps the highest progress and credit balance from either save. The game reloads after import. Finish your current shift first.</p>' +
      '<button type="button" class="button primary" data-import>Import and reload</button></section>' +
      '<p data-message role="status"></p><form method="dialog"><button class="button">Close</button></form>';
    document.body.append(dialog);
    const picker = dialog.querySelector("input");
    const preview = dialog.querySelector("[data-preview]");
    const summary = dialog.querySelector("[data-summary]");
    const message = dialog.querySelector("[data-message]");
    const confirm = dialog.querySelector("[data-import]");
    let pending = null;
    let selection = 0;
    function reset() {
      selection++;
      pending = null;
      picker.value = "";
      preview.hidden = true;
      message.textContent = "";
    }
    dialog.addEventListener("close", reset);
    for (const button of triggers) {
      button.addEventListener("click", () => {
        reset();
        dialog.showModal();
      });
    }
    dialog.querySelector("[data-export]").addEventListener("click", () => {
      try {
        message.textContent = exportBackup() ? "Backup downloaded." : "Play and save some progress before exporting a backup.";
      } catch {
        message.textContent = "The backup could not be downloaded. Check that this browser allows downloads and game storage.";
      }
    });
    dialog.querySelector("[data-select]").addEventListener("click", () => {
      picker.value = "";
      picker.click();
    });
    picker.addEventListener("change", async () => {
      const file = picker.files[0];
      if (!file) return;
      const revision = ++selection;
      pending = null;
      preview.hidden = true;
      message.textContent = "Reading backup…";
      try {
        const backup = file.size <= maxBackupSize ? parseBackup(await file.text()) : null;
        if (revision !== selection) return;
        if (!backup) {
          message.textContent = "Choose a valid BILMAGIC JSON backup.";
          return;
        }
        if (readBackupHistory().includes(backup.id)) {
          message.textContent = "This backup was already imported in this browser.";
          return;
        }
        pending = backup;
        summary.textContent = describeBackup(backup.entries);
        preview.hidden = false;
        message.textContent = "";
      } catch {
        if (revision === selection) message.textContent = "The backup could not be read.";
      }
    });
    confirm.addEventListener("click", async () => {
      if (!pending) return;
      const backup = pending;
      confirm.disabled = true;
      try {
        const apply = () => {
          const ids = readBackupHistory();
          if (ids.includes(backup.id)) return false;
          mergeEntries(backup.entries, backupHistoryKey, JSON.stringify([...ids.slice(-127), backup.id]));
          return true;
        };
        const imported = navigator.locks ? await navigator.locks.request(backupHistoryKey, apply) : apply();
        if (!imported) {
          pending = null;
          preview.hidden = true;
          message.textContent = "This backup was already imported in this browser.";
          return;
        }
        try { sessionStorage.setItem(backupNoticeKey, "yes"); } catch {}
        location.reload();
      } catch {
        message.textContent = "The backup could not be saved. Check that this browser allows game storage, then try again.";
      } finally {
        confirm.disabled = false;
      }
    });
    try {
      if (sessionStorage.getItem(backupNoticeKey)) {
        sessionStorage.removeItem(backupNoticeKey);
        message.textContent = "Backup imported. Your saved progress and upgrades are ready to use.";
        dialog.showModal();
      }
    } catch {}
  }

  const status = location.origin === newOrigin ? importSaves() : "";
  document.addEventListener("DOMContentLoaded", () => {
    const link = document.querySelector("[data-bilmagic-import]");
    const message = document.querySelector("[data-bilmagic-transfer-status]");
    if (link && location.origin === newOrigin) {
      link.href = new URL(path, oldOrigin).href;
      try { link.hidden = Boolean(localStorage.getItem(transferKey)); }
      catch { link.hidden = false; }
    }
    if (status && message) {
      message.textContent = status;
      message.hidden = false;
    }
    installSaveMenu();
  }, { once: true });
})();
