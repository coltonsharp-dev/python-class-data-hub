/* ============================================================
   script-style.js
   UI + Panel + Folder Trigger + Cursor + Color Adjuster
   Requires: window.ALAApp created by app.js
   ============================================================ */
(() => {
  "use strict";

  const app = window.ALAApp;
  if (!app) {
    console.error("ALAApp not found. Load app.js before script-style.js");
    return;
  }

  /* ---------- Cursor (locked behavior) ---------- */
  const cursor = document.getElementById("customCursor");
  if (cursor) {
    let mx = 0, my = 0;
    document.addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const loop = () => {
      cursor.style.left = mx + "px";
      cursor.style.top = my + "px";
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    const cursorBig = (on) => {
      cursor.style.width = on ? "52px" : "40px";
      cursor.style.height = on ? "52px" : "40px";
      cursor.style.borderWidth = on ? "3px" : "2px";
    };

    const hoverTargets = Array.from(document.querySelectorAll("button,.folder-container,.footer a,.color-btn,.copy-btn,.export-btn,.toggle-adjuster-btn"));
    hoverTargets.forEach((el) => {
      el.addEventListener("mouseenter", () => cursorBig(true));
      el.addEventListener("mouseleave", () => cursorBig(false));
    });
  }

  /* ---------- JSON loader (robust against empty/truncated) ---------- */
  async function loadLabResults() {
    const path = "./output_goog_nflx_week05/results.json";
    const r = await fetch(path, { cache: "no-store" });
    if (!r.ok) throw new Error(`Could not load ${path} (HTTP ${r.status})`);

    const text = await r.text();
    if (!text || !text.trim()) {
      const err = new Error("results.json is empty (0 bytes). Python export did not write data.");
      err.code = "EMPTY_JSON";
      throw err;
    }

    try {
      return JSON.parse(text);
    } catch (e) {
      const err = new Error("results.json is invalid/truncated JSON. Fix Python export to write atomically.");
      err.code = "BAD_JSON";
      err.details = e.message;
      throw err;
    }
  }

  /* ---------- Results panel wiring ----------
     Required IDs in HTML:
     - resultsFolder (clickable folder)
     - resultsPanel (panel container)
     - closeResultsBtn (close button)
     - resultsStatus (small status line)
     - resultsPre (pre/code area)
  ------------------------------------------------ */
  const resultsFolder = document.getElementById("resultsFolder");
  const resultsPanel = document.getElementById("resultsPanel");
  const closeResultsBtn = document.getElementById("closeResultsBtn");
  const resultsStatus = document.getElementById("resultsStatus");
  const resultsPre = document.getElementById("resultsPre");

  function panelOpen(open) {
    if (!resultsPanel) return;
    resultsPanel.classList.toggle("open", !!open);
  }

  async function openResults() {
    panelOpen(true);
    if (resultsStatus) resultsStatus.textContent = "Loading…";
    if (resultsPre) resultsPre.textContent = "";

    try {
      const data = await loadLabResults();
      if (resultsStatus) resultsStatus.textContent = "Loaded: output_goog_nflx_week05/results.json";
      if (resultsPre) resultsPre.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      if (resultsStatus) {
        if (err.code === "EMPTY_JSON") resultsStatus.textContent = "Found file, but it is EMPTY. Run python/Table_Compute.py (export is not writing).";
        else if (err.code === "BAD_JSON") resultsStatus.textContent = "Found file, but JSON is INVALID/TRUNCATED. Fix Python export (atomic write).";
        else resultsStatus.textContent = "Not found / cannot load. Check server root + path.";
      }
      if (resultsPre) resultsPre.textContent = (err.details ? `${err.message}\n\nDetails: ${err.details}` : String(err));
    }
  }

  if (resultsFolder) {
    resultsFolder.addEventListener("click", openResults);
    resultsFolder.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openResults(); }
    });
  }
  if (closeResultsBtn) closeResultsBtn.addEventListener("click", () => panelOpen(false));

  /* ---------- Schemes ---------- */
  const schemeButtons = Array.from(document.querySelectorAll(".color-btn"));
  schemeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const scheme = parseInt(btn.dataset.scheme, 10);
      app.setColorScheme(scheme);
      schemeButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      updatePickers();
    });
  });

  /* ---------- Color panel ---------- */
  const panelEl = document.getElementById("colorAdjusterPanel");
  const toggleBtn = document.getElementById("toggleAdjusterBtn");
  const closeBtn = document.getElementById("closeAdjusterBtn");

  function rgbToHex(r, g, b) {
    const toHex = (n) => {
      const h = Math.round(n * 255).toString(16);
      return h.length === 1 ? "0" + h : h;
    };
    return "#" + toHex(r) + toHex(g) + toHex(b);
  }

  function hexToRgb(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return m ? { r: parseInt(m[1], 16) / 255, g: parseInt(m[2], 16) / 255, b: parseInt(m[3], 16) / 255 } : null;
  }

  function updatePickers() {
    const u = app.getUniforms();
    const arr = [u.uColor1.value, u.uColor2.value, u.uColor3.value, u.uColor4.value, u.uColor5.value, u.uColor6.value];
    arr.forEach((c, i) => {
      const picker = document.getElementById(`colorPicker${i + 1}`);
      const display = document.getElementById(`colorValue${i + 1}`);
      if (!picker || !display) return;
      const hex = rgbToHex(c.x, c.y, c.z);
      picker.value = hex;
      display.value = hex.toUpperCase();
    });
  }

  if (toggleBtn && panelEl) {
    toggleBtn.addEventListener("click", () => {
      panelEl.classList.toggle("open");
      const isOpen = panelEl.classList.contains("open");
      if (isOpen) { updatePickers(); toggleBtn.style.display = "none"; }
      else toggleBtn.style.display = "block";
    });
  }
  if (closeBtn && panelEl && toggleBtn) {
    closeBtn.addEventListener("click", () => {
      panelEl.classList.remove("open");
      toggleBtn.style.display = "block";
    });
  }

  for (let i = 1; i <= 6; i++) {
    const picker = document.getElementById(`colorPicker${i}`);
    const display = document.getElementById(`colorValue${i}`);
    if (!picker || !display) continue;

    picker.addEventListener("input", (e) => {
      const rgb = hexToRgb(e.target.value);
      if (!rgb) return;
      const u = app.getUniforms();
      const uni = u[`uColor${i}`];
      if (!uni) return;
      uni.value.set(rgb.r, rgb.g, rgb.b);
      display.value = e.target.value.toUpperCase();
    });
  }

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = btn.dataset.copy;
      const d = document.getElementById(`colorValue${idx}`);
      if (!d || !navigator.clipboard) return;
      navigator.clipboard.writeText(d.value).then(() => {
        btn.textContent = "Copied!";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("copied");
        }, 1600);
      }).catch(() => {});
    });
  });

  const exportAllBtn = document.getElementById("exportAllBtn");
  if (exportAllBtn) {
    exportAllBtn.addEventListener("click", () => {
      if (!navigator.clipboard) return;
      const colors = [];
      for (let i = 1; i <= 6; i++) {
        const d = document.getElementById(`colorValue${i}`);
        if (d) colors.push(d.value);
      }
      const text =
        `Color Scheme:\n${colors.map((c, i) => `Color ${i + 1}: ${c}`).join("\n")}\n\n` +
        `Hex Array: [${colors.map((c) => `"${c}"`).join(", ")}]`;
      navigator.clipboard.writeText(text).then(() => {
        exportAllBtn.textContent = "Copied!";
        setTimeout(() => (exportAllBtn.textContent = "Export All Colors"), 1600);
      }).catch(() => {});
    });
  }

  // Initialize UI state
  updatePickers();
})();
