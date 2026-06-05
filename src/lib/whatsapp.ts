export function buildWhatsAppUrl(phone?: string | null, text = "") {
  if (!phone) return null;

  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function parseWhatsAppTarget(target?: string | null) {
  if (!target) return null;

  const normalizedUrl = normalizeWhatsAppUrl(target);
  if (!normalizedUrl) return null;

  const parsedUrl = new URL(normalizedUrl);
  const phone = parsedUrl.pathname.replace(/\D/g, "");
  if (!phone) return null;

  return {
    phone,
    text: parsedUrl.searchParams.get("text") ?? "",
  };
}

export function openWhatsAppTarget(target?: string | null) {
  const parsedTarget = parseWhatsAppTarget(target);
  if (!parsedTarget) return false;

  const encodedText = encodeURIComponent(parsedTarget.text);
  const appUrl = `whatsapp://send?phone=${parsedTarget.phone}&text=${encodedText}`;
  const webUrl = `https://web.whatsapp.com/send?phone=${parsedTarget.phone}&text=${encodedText}`;
  const openedWindow = window.open(appUrl, "_blank", "noopener,noreferrer");

  window.setTimeout(() => {
    if (!document.hidden) {
      window.open(webUrl, "_blank", "noopener,noreferrer");
    }
  }, 700);

  return Boolean(openedWindow);
}

export function normalizeWhatsAppUrl(url?: string | null) {
  if (!url) return null;

  try {
    const trimmedUrl = url.trim();
    const parseableUrl = /^(api|web)\.whatsapp\.com\//.test(trimmedUrl) || /^wa\.me\//.test(trimmedUrl)
      ? `https://${trimmedUrl}`
      : trimmedUrl;
    const parsedUrl = new URL(parseableUrl);
    const host = parsedUrl.hostname.replace(/^www\./, "");

    if (host === "wa.me") {
      const phone = parsedUrl.pathname.replace(/\D/g, "");
      const text = parsedUrl.searchParams.get("text") ?? "";
      return buildWhatsAppUrl(phone, text);
    }

    if (host === "api.whatsapp.com" || host === "web.whatsapp.com") {
      const phone = parsedUrl.searchParams.get("phone");
      const text = parsedUrl.searchParams.get("text") ?? "";
      return buildWhatsAppUrl(phone, text);
    }
  } catch {
    return null;
  }

  return null;
}
