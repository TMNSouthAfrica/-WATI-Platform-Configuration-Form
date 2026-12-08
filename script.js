(function () {
  "use strict";

  var CFG = Object.assign({ SUBMIT_URL: "", MAX_LOGO_MB: 5, RECOMMENDED_LOGO_PX: 640 }, window.TMN_FORM_CONFIG || {});
  var $ = function (id) { return document.getElementById(id); };

  var form = $("config-form");
  var formView = $("form-view");
  var successView = $("success-view");
  var submitBtn = $("submit-btn");
  var statusEl = $("form-status");

  var el = {
    website: $("website"),
    cc: $("country-code"),
    phone: $("phone"),
    displayName: $("displayName"),
    logo: $("logo"),
    email: $("email"),
    industry: $("industry"),
    honeypot: $("company_fax")
  };

  var logoFile = null;
  var logoUrl = null;

  $("year").textContent = new Date().getFullYear();

  /* ---------------- Helpers ---------------- */
  function normaliseUrl(v) {
    v = v.trim();
    if (!v) return v;
    if (!/^https?:\/\//i.test(v)) v = "https://" + v;
    return v;
  }
  function isValidUrl(v) {
    try {
      var u = new URL(v);
      return (u.protocol === "http:" || u.protocol === "https:") && /\.[a-z]{2,}$/i.test(u.hostname);
    } catch (e) { return false; }
  }
  function phoneDigits() {
    var d = el.phone.value.replace(/\D/g, "");
    if (el.cc.value === "+27" || d.length > 9) d = d.replace(/^0+/, ""); // drop trunk 0 (e.g. 082… → 82…)
    return d;
  }
  function fullPhone() { var d = phoneDigits(); return d ? el.cc.value + d : ""; }
  function initials(name) {
    var parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "YB";
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  }
  function formatBytes(b) { return b < 1024 * 1024 ? Math.round(b / 1024) + " KB" : (b / 1024 / 1024).toFixed(1) + " MB"; }
  function fieldWrap(input) { return input.closest(".field"); }

  function setError(input, msg) {
    var wrap = fieldWrap(input);
    var err = wrap.querySelector(".error");
    wrap.classList.toggle("invalid", !!msg);
    if (err) err.textContent = msg || "";
    input.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  /* ---------------- Validation ---------------- */
  var validators = {
    website: function () {
      var v = el.website.value.trim();
      if (!v) return "Please enter your business website address.";
      if (!isValidUrl(normaliseUrl(v))) return "Please enter a valid website address, e.g. https://www.yourbusiness.co.za";
      return "";
    },
    phone: function () {
      var d = phoneDigits();
      if (!d) return "Please enter the contact number for your WhatsApp platform.";
      if (d.length < 7 || d.length > 13) return "Please enter a valid phone number.";
      if (el.cc.value === "+27" && d.length !== 9) return "South African numbers should have 10 digits, e.g. 021 123 4567.";
      return "";
    },
    displayName: function () {
      var v = el.displayName.value.trim();
      if (!v) return "Please enter the display name your customers will see.";
      if (v.length < 2) return "Display name is too short.";
      return "";
    },
    logo: function () {
      if (!logoFile) return "Please upload your company logo.";
      if (!/^image\/(png|jpe?g|webp|svg\+xml)$/.test(logoFile.type)) return "Please upload a PNG, JPG, WEBP or SVG image.";
      if (logoFile.size > CFG.MAX_LOGO_MB * 1024 * 1024) return "The logo must be smaller than " + CFG.MAX_LOGO_MB + " MB.";
      return "";
    },
    email: function () {
      var v = el.email.value.trim();
      if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Please enter a valid email address.";
      return "";
    }
  };

  function validate(key) {
    var msg = validators[key]();
    setError(key === "logo" ? el.logo : el[key], msg);
    if (!form.querySelector(".field.invalid") && statusEl.textContent) showStatus("");
    return !msg;
  }

  ["website", "phone", "displayName", "email"].forEach(function (key) {
    el[key].addEventListener("blur", function () { if (el[key].value.trim()) validate(key); });
    el[key].addEventListener("input", function () {
      if (fieldWrap(el[key]).classList.contains("invalid")) validate(key);
    });
  });
  el.cc.addEventListener("change", function () { if (el.phone.value.trim()) validate("phone"); updatePreview(); });
  el.website.addEventListener("blur", function () {
    if (el.website.value.trim()) el.website.value = normaliseUrl(el.website.value);
  });

  /* ---------------- Logo upload ---------------- */
  var dropzone = $("dropzone");

  function setLogo(file) {
    if (logoUrl) URL.revokeObjectURL(logoUrl);
    logoFile = file || null;
    logoUrl = file ? URL.createObjectURL(file) : null;

    $("dz-empty").hidden = !!file;
    $("dz-filled").hidden = !file;

    if (file) {
      $("logo-thumb").src = logoUrl;
      $("logo-name").textContent = file.name;
      $("logo-size").textContent = formatBytes(file.size);
      var dims = $("logo-dims");
      dims.textContent = ""; dims.classList.remove("warn");
      if (file.type !== "image/svg+xml") {
        var img = new Image();
        img.onload = function () {
          var w = img.naturalWidth, h = img.naturalHeight, rec = CFG.RECOMMENDED_LOGO_PX;
          var note = w + " × " + h + " px";
          if (w !== h) { note += " · not square, will be cropped"; dims.classList.add("warn"); }
          else if (w < rec) { note += " · smaller than the recommended " + rec + " × " + rec; dims.classList.add("warn"); }
          dims.textContent = note;
        };
        img.src = logoUrl;
      }
    } else {
      el.logo.value = "";
    }
    validate("logo");
    if (!file) setError(el.logo, "");
    updatePreview();
  }

  el.logo.addEventListener("change", function () { setLogo(el.logo.files[0]); });
  $("logo-remove").addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); setLogo(null); });

  ["dragenter", "dragover"].forEach(function (t) {
    dropzone.addEventListener(t, function (e) { e.preventDefault(); dropzone.classList.add("dragover"); });
  });
  ["dragleave", "drop"].forEach(function (t) {
    dropzone.addEventListener(t, function (e) { e.preventDefault(); dropzone.classList.remove("dragover"); });
  });
  dropzone.addEventListener("drop", function (e) {
    var f = e.dataTransfer && e.dataTransfer.files[0];
    if (f) setLogo(f);
  });

  /* ---------------- Live preview ---------------- */
  function setAvatar(avatarId, initialsId, name) {
    var av = $(avatarId);
    var existing = av.querySelector("img");
    if (logoUrl) {
      if (!existing) { existing = document.createElement("img"); existing.alt = ""; av.appendChild(existing); }
      existing.src = logoUrl;
      $(initialsId).hidden = true;
    } else {
      if (existing) existing.remove();
      $(initialsId).hidden = false;
      $(initialsId).textContent = initials(name);
    }
  }

  function showRow(rowId, valueId, value) {
    $(rowId).hidden = !value;
    $(valueId).textContent = value || "";
  }

  function updatePreview() {
    var name = el.displayName.value.trim() || "Your Business";
    ["pv-name", "pv-name-msg", "pv-name-lg"].forEach(function (id) { $(id).textContent = name; });
    setAvatar("pv-avatar", "pv-initials", name);
    setAvatar("pv-avatar-lg", "pv-initials-lg", name);

    var d = phoneDigits();
    $("pv-phone").textContent = el.cc.value + " " + (d ? d.replace(/(\d{2})(\d{3})(\d+)/, "$1 $2 $3") : "—");

    showRow("pv-industry-row", "pv-industry", el.industry.value);
    var web = el.website.value.trim().replace(/^https?:\/\//i, "").replace(/\/$/, "");
    showRow("pv-web-row", "pv-web", web);
    showRow("pv-email-row", "pv-email", el.email.value.trim());
  }

  ["displayName", "phone", "website", "email"].forEach(function (k) { el[k].addEventListener("input", updatePreview); });
  el.industry.addEventListener("change", updatePreview);
  updatePreview();

  /* ---------------- Submit ---------------- */
  function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.classList.toggle("loading", on);
    submitBtn.querySelector(".btn-label").textContent = on ? "Submitting…" : "Submit configuration";
  }

  function showStatus(msg) {
    statusEl.textContent = msg || "";
    statusEl.className = "form-status" + (msg ? " error-msg" : "");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    showStatus("");

    var order = ["website", "phone", "displayName", "logo", "email"];
    var firstInvalid = null;
    order.forEach(function (key) {
      if (!validate(key) && !firstInvalid) firstInvalid = key === "logo" ? dropzone : el[key];
    });
    if (firstInvalid) {
      showStatus("Please check the highlighted fields and try again.");
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
      if (firstInvalid.focus) firstInvalid.focus({ preventScroll: true });
      if (firstInvalid === dropzone) el.logo.focus({ preventScroll: true });
      return;
    }

    // Silently drop bot submissions caught by the honeypot.
    if (el.honeypot.value) { showSuccess(); return; }

    setLoading(true);

    logoToDataUrl(logoFile, CFG.RECOMMENDED_LOGO_PX)
      .then(function (logoDataUrl) {
        var payload = {
          website_address: normaliseUrl(el.website.value),
          phone_number: fullPhone(),
          country_code: el.cc.value,
          phone_local: el.phone.value.trim(),
          display_name: el.displayName.value.trim(),
          business_email: el.email.value.trim(),
          business_industry: el.industry.value,
          company_logo_filename: logoFile.name.replace(/\.[^.]+$/, "") + ".png",
          company_logo_original_filename: logoFile.name,
          company_logo_mime: "image/png",
          company_logo_base64: logoDataUrl.split(",")[1],
          submitted_at: new Date().toISOString(),
          source_url: window.location.href
        };

        if (!CFG.SUBMIT_URL) {
          console.info("[TMN form] Demo mode — no SUBMIT_URL configured. Payload:", payload);
          return new Promise(function (r) { setTimeout(r, 900); });
        }

        // JSON is what Pabbly's "Catch Webhook" parses reliably (multipart file uploads arrive empty).
        return fetch(CFG.SUBMIT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }).then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
        });
      })
      .then(function () {
        setLoading(false);
        showSuccess();
      })
      .catch(function (err) {
        console.error("[TMN form] Submission failed:", err);
        setLoading(false);
        showStatus("Something went wrong while submitting. Please try again, or chat to us on WhatsApp if the problem continues.");
      });
  });

  /**
   * Converts the uploaded logo to a PNG data URL no larger than maxPx on its
   * longest side (WhatsApp recommends 640 x 640). Keeps the payload small.
   */
  function logoToDataUrl(file, maxPx) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth || maxPx, h = img.naturalHeight || maxPx;
        var scale = Math.min(1, maxPx / Math.max(w, h));
        var canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        var ctx = canvas.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        try { resolve(canvas.toDataURL("image/png")); } catch (e) { reject(e); }
      };
      img.onerror = function () { reject(new Error("Could not read the logo image.")); };
      img.src = logoUrl;
    });
  }

  function showSuccess() {
    formView.hidden = true;
    successView.hidden = false;
    successView.focus();
    window.scrollTo({ top: successView.getBoundingClientRect().top + window.scrollY - 160, behavior: "smooth" });
  }

  $("submit-another").addEventListener("click", function () {
    form.reset();
    setLogo(null);
    ["website", "phone", "displayName", "email"].forEach(function (k) { setError(el[k], ""); });
    showStatus("");
    updatePreview();
    successView.hidden = true;
    formView.hidden = false;
    el.website.focus();
  });
})();
