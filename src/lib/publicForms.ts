export const PUBLIC_FIELD_OPTIONS = [
  { key: "name", label: "Nome", fixed: true },
  { key: "phone", label: "Telefone", fixed: true },
  { key: "email", label: "Email" },
  { key: "city", label: "Cidade" },
  { key: "state", label: "Estado" },
  { key: "notes", label: "Observacoes" },
] as const;

export const DEFAULT_REQUIRED_FIELDS = ["name", "phone"];
export const PUBLIC_FORM_ASSET_BUCKET = "public-form-assets";
export const PUBLIC_FORM_IMAGE_WIDTH = 1200;
export const PUBLIC_FORM_IMAGE_HEIGHT = 500;
export const PUBLIC_FORM_FILE_SIZE_LIMIT = 10 * 1024 * 1024;

export function normalizeRequiredFields(requiredFields: unknown) {
  if (!Array.isArray(requiredFields)) return DEFAULT_REQUIRED_FIELDS;
  const validFields = requiredFields.filter((field): field is string => typeof field === "string" && field.length > 0);
  return validFields.length > 0 ? validFields : DEFAULT_REQUIRED_FIELDS;
}

export function normalizeOptionalFields(optionalFields: unknown) {
  if (!Array.isArray(optionalFields)) return [];
  return optionalFields.filter((field): field is string => typeof field === "string" && field.length > 0);
}

export function getPublicFunnelConfig(funnel: any) {
  return {
    title: funnel?.public_headline || funnel?.name || "Formulario de cadastro",
    subtitle: funnel?.public_subtitle || funnel?.description || "",
    logoUrl: funnel?.public_logo_url || "",
    buttonColor: funnel?.public_button_color || "#2563EB",
    buttonText: funnel?.public_button_text || "Cadastrar",
    backgroundColor: funnel?.public_background_color || "",
    successMessage: funnel?.public_success_message || "Cadastro realizado com sucesso!",
    successRedirectUrl: funnel?.public_success_redirect_url || "",
    successButtonText: funnel?.public_success_button_text || "Voltar ao formulario",
    metaPixelCode: funnel?.meta_pixel_code || "",
  };
}

export function buildPublicAssetPath(entityId: string, fileName: string, prefix = "asset") {
  const extension = fileName.split(".").pop()?.toLowerCase() || "bin";
  return `${entityId}/${prefix}-${Date.now()}.${extension}`;
}

export function buildPublicFormAssetPath(funnelId: string, fileName: string) {
  return buildPublicAssetPath(funnelId, fileName, "hero");
}

export async function preparePublicImageUpload(file: File) {
  if (file.type === "image/svg+xml") {
    return { blob: file, extension: "svg" };
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    reader.readAsDataURL(file);
  });

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Não foi possível processar a imagem."));
    img.src = dataUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = PUBLIC_FORM_IMAGE_WIDTH;
  canvas.height = PUBLIC_FORM_IMAGE_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Não foi possível preparar a imagem.");

  const scale = Math.max(PUBLIC_FORM_IMAGE_WIDTH / image.width, PUBLIC_FORM_IMAGE_HEIGHT / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  const offsetX = (PUBLIC_FORM_IMAGE_WIDTH - drawWidth) / 2;
  const offsetY = (PUBLIC_FORM_IMAGE_HEIGHT - drawHeight) / 2;

  context.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.92));
  if (!blob) throw new Error("Não foi possível gerar a imagem final.");

  return { blob, extension: "webp" };
}

export function getQrCodeUrl(publicUrl: string, format: "png" | "svg" = "png", size = 220) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&format=${format}&data=${encodeURIComponent(publicUrl)}`;
}

export async function downloadQrCode(publicUrl: string, format: "png" | "svg", fileName: string) {
  const response = await fetch(getQrCodeUrl(publicUrl, format, 768));
  if (!response.ok) {
    throw new Error("Não foi possível gerar o QR Code.");
  }

  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = `${fileName}.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(blobUrl);
}

export function extractMetaPixelScript(metaPixelCode: string) {
  if (!metaPixelCode) return "";
  const trimmed = metaPixelCode.trim();
  // If user pasted only the numeric Pixel ID, build the standard snippet
  if (/^\d{6,20}$/.test(trimmed)) {
    return `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${trimmed}');fbq('track','PageView');`;
  }

  const scriptContents = Array.from(trimmed.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))
    .map((match) => match[1].trim())
    .filter(Boolean);

  if (scriptContents.length > 0) {
    return scriptContents.join("\n");
  }

  return trimmed
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, "")
    .replace(/<\/?script[^>]*>/gi, "")
    .trim();
}

export function getCampaignParams(search: string) {
  const params = new URLSearchParams(search);
  return {
    utm_source: params.get("utm_source"),
    utm_medium: params.get("utm_medium"),
    utm_campaign: params.get("utm_campaign"),
  };
}
