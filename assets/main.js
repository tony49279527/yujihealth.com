// Google Analytics 4 (G-L7FK5X2K0X) with Consent Mode v2 — analytics loads only after consent
(function () {
  var CONSENT_KEY = "yuji:analytics-consent";
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied"
  });
  var stored = null;
  try { stored = window.localStorage.getItem(CONSENT_KEY); } catch (e) {}
  function loadGa() {
    if (window.__yujiGaLoaded) return;
    window.__yujiGaLoaded = true;
    var gaScript = document.createElement("script");
    gaScript.async = true;
    gaScript.src = "https://www.googletagmanager.com/gtag/js?id=G-L7FK5X2K0X";
    document.head.appendChild(gaScript);
    gtag("js", new Date());
    gtag("config", "G-L7FK5X2K0X");
  }
  function saveChoice(choice) {
    try { window.localStorage.setItem(CONSENT_KEY, choice); } catch (e) {}
    if (choice === "granted") {
      gtag("consent", "update", { analytics_storage: "granted" });
      loadGa();
    }
  }
  if (stored === "granted") {
    gtag("consent", "update", { analytics_storage: "granted" });
    loadGa();
  } else if (stored !== "denied") {
    var showBanner = function () {
      if (document.getElementById("yuji-consent-banner")) return;
      var isZh = (document.documentElement.lang || "en").toLowerCase().startsWith("zh");
      var banner = document.createElement("div");
      banner.id = "yuji-consent-banner";
      banner.setAttribute("role", "dialog");
      banner.setAttribute("aria-label", isZh ? "Cookie 同意" : "Cookie consent");
      banner.style.cssText = "position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#fff;color:#1a1a1a;border:1px solid #ddd;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.18);padding:16px 18px;font-size:14px;line-height:1.5";
      var text = document.createElement("p");
      text.style.cssText = "margin:0 0 12px";
      text.textContent = isZh
        ? "我们使用 Google Analytics 统计访问量，仅在您同意后才会加载。您可以拒绝，不影响浏览和询盘。"
        : "We use Google Analytics to measure site traffic. It loads only if you accept. Declining does not affect browsing or sending an inquiry.";
      var row = document.createElement("div");
      row.style.cssText = "display:flex;gap:10px;flex-wrap:wrap";
      var accept = document.createElement("button");
      accept.type = "button";
      accept.textContent = isZh ? "同意" : "Accept";
      accept.style.cssText = "background:#111;color:#fff;border:0;border-radius:8px;padding:9px 18px;cursor:pointer;font-size:14px";
      var decline = document.createElement("button");
      decline.type = "button";
      decline.textContent = isZh ? "拒绝" : "Decline";
      decline.style.cssText = "background:#fff;color:#111;border:1px solid #bbb;border-radius:8px;padding:9px 18px;cursor:pointer;font-size:14px";
      var privacy = document.createElement("a");
      privacy.href = "/privacy/";
      privacy.textContent = isZh ? "隐私政策" : "Privacy policy";
      privacy.style.cssText = "align-self:center;color:#555";
      accept.addEventListener("click", function () { saveChoice("granted"); banner.remove(); });
      decline.addEventListener("click", function () { saveChoice("denied"); banner.remove(); });
      row.appendChild(accept); row.appendChild(decline); row.appendChild(privacy);
      banner.appendChild(text); banner.appendChild(row);
      document.body.appendChild(banner);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", showBanner);
    else showBanner();
  }
  document.addEventListener("click", function (event) {
    if (event.target && event.target.closest && event.target.closest("[data-consent-reset]")) {
      try { window.localStorage.removeItem(CONSENT_KEY); } catch (e) {}
      window.location.reload();
    }
  });
})();

const navToggle = document.querySelector("[data-nav-toggle]");
const siteNav = document.querySelector("[data-site-nav]");
const inquiryForms = document.querySelectorAll("[data-inquiry-form]");
const attributionKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
const attributionPrefix = "yuji:attribution:";
const currentUrl = new URL(window.location.href);
const currentPath = window.location.pathname.replace(/\/$/, "") || "/";
const isZh = (document.documentElement.lang || "en").toLowerCase().startsWith("zh");
const analyticsProducts = new Set([
  "Menstrual cup OEM",
  "Menstrual cups",
  "Menstrual discs",
  "Sanitary pads and liners",
  "Accessories and starter kits",
  "OEM/ODM mixed program",
  "Quality documents",
]);
const productAliases = {
  "Menstrual cup OEM": "Menstrual cups",
};
const normalizeProduct = (value) => productAliases[value] || value;
const analyticsProduct = (value) => {
  const normalizedProduct = normalizeProduct(value);
  return analyticsProducts.has(normalizedProduct) ? normalizedProduct : "unspecified";
};

const trackEvent = (name, props = {}) => {
  if (typeof window.plausible !== "function") return;
  window.plausible(name, { props });
};

const eventLanguage = isZh ? "zh" : "en";
const eventContentType = currentPath.startsWith("/resources/") ? "guide" : currentPath === "/" ? "home" : "page";
const ATTACHMENT_MAX_BYTES = 2 * 1024 * 1024;
const ATTACHMENT_EXTENSIONS = ["pdf", "xls", "xlsx", "doc", "docx", "png", "jpg", "jpeg"];

try {
  if (!window.sessionStorage.getItem(`${attributionPrefix}landing_page`)) {
    window.sessionStorage.setItem(`${attributionPrefix}landing_page`, currentUrl.pathname);
  }

  attributionKeys.forEach((key) => {
    const value = currentUrl.searchParams.get(key);
    if (value && !window.sessionStorage.getItem(`${attributionPrefix}${key}`)) {
      window.sessionStorage.setItem(`${attributionPrefix}${key}`, value.slice(0, 160));
    }
  });
} catch {
  // Attribution is optional when browser storage is unavailable.
}

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    siteNav.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("nav-open", !isOpen);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      navToggle.setAttribute("aria-expanded", "false");
      siteNav.classList.remove("is-open");
      document.body.classList.remove("nav-open");
    }
  });
}

document.querySelectorAll("[data-site-nav] a[href]").forEach((link) => {
  const href = link.getAttribute("href");
  if (!href || href.startsWith("#")) return;
  const linkPath = new URL(href, window.location.origin).pathname.replace(/\/$/, "") || "/";
  if (linkPath === currentPath || (linkPath !== "/" && currentPath.startsWith(linkPath))) {
    link.classList.add("is-active");
  }
});

async function initAnalytics() {
  try {
    const response = await fetch("/config/analytics.json", { credentials: "same-origin" });
    if (!response.ok) return;
    const config = await response.json();
    if (!config || config.enabled !== true) return;

    if (config.provider === "plausible" && config.plausibleDomain && config.plausibleScriptSrc) {
      window.plausible = window.plausible || function plausible() {
        (window.plausible.q = window.plausible.q || []).push(arguments);
      };
      const script = document.createElement("script");
      script.defer = true;
      script.setAttribute("data-domain", config.plausibleDomain);
      script.src = config.plausibleScriptSrc;
      document.head.appendChild(script);

      if (currentPath === "/contact" || currentPath === "/zh/contact") {
        trackEvent("contact_arrival", { page: currentPath });
      }
    }
  } catch {
    // Analytics is optional and must fail silently.
  }
}

initAnalytics();

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest('a[href^="/contact/"], a[href^="/zh/contact/"]');
  if (!link) return;
  const destination = new URL(link.href, window.location.origin);
  trackEvent("product_cta", {
    sourcePage: currentPath,
    product: analyticsProduct(destination.searchParams.get("product")),
  });
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest('a[href$=".pdf"]');
  if (!link) return;
  trackEvent("pdf_download", {
    page_path: currentPath,
    language: eventLanguage,
    content_type: eventContentType,
    file_name: link.getAttribute("href").split("/").pop().slice(0, 120),
  });
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest('a[href^="mailto:"]');
  if (!link) return;
  trackEvent("email_click", {
    page_path: currentPath,
    language: eventLanguage,
    content_type: eventContentType,
  });
});

const readAttachmentFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve({ filename: file.name, content: base64 });
    };
    reader.onerror = () => reject(new Error("Attachment could not be read."));
    reader.readAsDataURL(file);
  });

inquiryForms.forEach((inquiryForm) => {
  const formNote = inquiryForm.querySelector("[data-form-note]");
  const submitButton = inquiryForm.querySelector('button[type="submit"]');
  const defaultSubmitLabel = submitButton ? submitButton.textContent : "";
  const productSelect = inquiryForm.querySelector('select[name="product"]');
  const sourcePageInput = inquiryForm.querySelector('input[name="sourcePage"]');
  const landingPageInput = inquiryForm.querySelector('input[name="landingPage"]');
  const campaignInput = inquiryForm.querySelector('input[name="campaign"]');
  const requestedProduct = normalizeProduct(new URL(window.location.href).searchParams.get("product"));
  let rfqStarted = false;

  if (productSelect && requestedProduct) {
    const hasMatchingOption = Array.from(productSelect.options).some((option) => option.value === requestedProduct);
    if (hasMatchingOption) productSelect.value = requestedProduct;
  }

  if (sourcePageInput && document.referrer) {
    try {
      const referrerUrl = new URL(document.referrer);
      if (referrerUrl.origin === window.location.origin) sourcePageInput.value = referrerUrl.pathname;
    } catch {
      sourcePageInput.value = "";
    }
  }

  try {
    if (landingPageInput) {
      landingPageInput.value = window.sessionStorage.getItem(`${attributionPrefix}landing_page`) || currentUrl.pathname;
    }
    if (campaignInput) {
      campaignInput.value = attributionKeys
        .map((key) => {
          const value = window.sessionStorage.getItem(`${attributionPrefix}${key}`);
          return value ? `${key}=${value}` : "";
        })
        .filter(Boolean)
        .join(" | ");
    }
  } catch {
    if (landingPageInput) landingPageInput.value = currentUrl.pathname;
  }

  const setFormNote = (message, state = "neutral") => {
    if (!formNote) return;
    formNote.textContent = message;
    formNote.classList.toggle("is-success", state === "success");
    formNote.classList.toggle("is-error", state === "error");
  };

  inquiryForm.addEventListener("input", (event) => {
    if (rfqStarted || !(event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement)) return;
    if (event.target.name === "website" || !String(event.target.value || "").trim()) return;
    rfqStarted = true;
    trackEvent("rfq_start", {
      product: analyticsProduct(productSelect?.value || requestedProduct),
      landingPage: landingPageInput?.value || currentPath,
      sourcePage: sourcePageInput?.value || "direct",
    });
  });

  inquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(inquiryForm);
    const attachmentInput = inquiryForm.querySelector('input[name="attachment"]');
    const attachmentFile = attachmentInput && attachmentInput.files ? attachmentInput.files[0] : null;
    const payload = {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      company: String(data.get("company") || "").trim(),
      country: String(data.get("country") || "").trim(),
      sales_channel: String(data.get("sales_channel") || "").trim(),
      product: String(data.get("product") || "").trim(),
      volume: String(data.get("volume") || "").trim(),
      spec_direction: String(data.get("spec_direction") || "").trim(),
      packaging: String(data.get("packaging") || "").trim(),
      sample_needs: String(data.get("sample_needs") || "").trim(),
      shipping: String(data.get("shipping") || "").trim(),
      timeline: String(data.get("timeline") || "").trim(),
      documents: String(data.get("documents") || "").trim(),
      brief_link: String(data.get("brief_link") || "").trim(),
      message: String(data.get("message") || "").trim(),
      website: String(data.get("website") || "").trim(),
      sourcePage: String(data.get("sourcePage") || "").trim(),
      landingPage: String(data.get("landingPage") || "").trim(),
      campaign: String(data.get("campaign") || "").trim(),
    };

    if (!payload.name || !payload.email || !payload.country || !payload.product || !payload.message) {
      setFormNote(isZh ? "请填写姓名、邮箱、目标市场、产品类别和项目说明后再发送。" : "Please add your name, email, target market, product category, and project message before sending.", "error");
      return;
    }

    if (attachmentFile) {
      const extension = attachmentFile.name.split(".").pop().toLowerCase();
      if (!ATTACHMENT_EXTENSIONS.includes(extension)) {
        setFormNote(isZh ? "附件格式不支持，请使用 PDF、Excel、Word、PNG 或 JPG。" : "Unsupported attachment type. Use PDF, Excel, Word, PNG, or JPG.", "error");
        return;
      }
      if (attachmentFile.size > ATTACHMENT_MAX_BYTES) {
        setFormNote(isZh ? "附件需小于 2 MB，较大文件请改用简介链接。" : "Attachment must be 2 MB or smaller — use a brief link for larger files.", "error");
        return;
      }
      try {
        payload.attachment = await readAttachmentFile(attachmentFile);
      } catch {
        setFormNote(isZh ? "附件读取失败，请重试或改用简介链接。" : "Attachment could not be read. Try again or use a brief link.", "error");
        return;
      }
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = isZh ? "正在发送询价..." : "Sending RFQ...";
    }

    try {
      trackEvent("rfq_submit_client", {
        product: analyticsProduct(payload.product),
        landingPage: payload.landingPage || currentPath,
        sourcePage: payload.sourcePage || "direct",
      });

      const response = await fetch("/api/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const failure = await response.json().catch(() => ({}));
        throw new Error(failure.error || "Contact endpoint unavailable");
      }

      const result = await response.json().catch(() => ({}));
      trackEvent("rfq_provider_accepted", {
        product: analyticsProduct(payload.product),
        landingPage: payload.landingPage || currentPath,
        sourcePage: payload.sourcePage || "direct",
        status: result.status || "accepted",
      });
      trackEvent("lead_form_submit", {
        page_path: currentPath,
        product_category: analyticsProduct(payload.product),
        language: eventLanguage,
        content_type: eventContentType,
        has_attachment: Boolean(payload.attachment),
      });

      const refPart = result.inquiryId ? `ref=${encodeURIComponent(result.inquiryId)}` : "";
      const langPart = isZh ? "lang=zh" : "";
      const query = [refPart, langPart].filter(Boolean).join("&");
      window.location.href = `/contact/success/${query ? `?${query}` : ""}`;
    } catch (error) {
      setFormNote(isZh ? "在线提交暂时不可用。请将市场、数量、包装和文件需求发送至 info@yujihealth.com。" : "Online submission is temporarily unavailable. Email info@yujihealth.com with your market, volume, packaging, and document needs.", "error");
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = defaultSubmitLabel;
      }
    }
  });
});
