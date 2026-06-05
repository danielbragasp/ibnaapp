import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface ContactPayload {
  contact_id: string;
  contact_name: string;
  contact_email?: string;
  contact_phone?: string;
  event?: string;
  funnel_id?: string;
  funnel_name?: string;
  project_id?: string;
  project_name?: string;
  stage_id?: string;
  whatsapp_template_id_override?: string;
  extra_vars?: Record<string, string>;
  skip_contact?: boolean;
  skip_responsibles?: boolean;
}

interface AutomationRule {
  active: boolean;
  channel?: string | null;
  event: string;
  funnel_id: string | null;
  id: string;
  project_id: string | null;
  recipient_type: string;
  stage_id: string | null;
  whatsapp_template_id: string | null;
}

interface InteractiveButton {
  id: string;
  title: string;
  displayText: string;
}

interface WhatsAppTemplate {
  active: boolean;
  body_text: string;
  buttons?: unknown;
  delivery_type?: string | null;
  funnel_id?: string | null;
  id: string;
  interactive_footer?: string | null;
  interactive_title?: string | null;
  is_default?: boolean;
  media_file_name?: string | null;
  media_mime_type?: string | null;
  media_type?: string | null;
  media_url?: string | null;
  name: string;
  official_contact_company?: string | null;
  official_contact_email?: string | null;
  official_contact_name?: string | null;
  official_contact_phone?: string | null;
  official_contact_url?: string | null;
  project_id?: string | null;
  send_media_attachment?: boolean | null;
  send_official_contact?: boolean | null;
  stage_id?: string | null;
}

interface OfficialContactCard {
  fullName: string;
  phoneNumber: string;
  organization?: string;
  email?: string;
  url?: string;
  wuid: string;
}

interface MediaAttachment {
  fileName: string;
  media: string;
  mediatype: "image" | "video" | "document";
  mimetype: string;
}

function replaceVariables(template: string, vars: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(vars)) {
    result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), value || "");
  }
  return result;
}

function normalizeValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

function normalizeWhatsAppNumber(raw?: string | null): string | null {
  if (!raw) return null;
  const digits = String(raw).replace(/\D/g, "");
  if (!digits) return null;

  if (digits.startsWith("55") && digits.length >= 12) return digits;
  if (digits.length >= 10 && digits.length <= 11) return `55${digits}`;
  if (digits.length > 11) return digits;
  return null;
}

function normalizeUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const value = raw.trim();
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  return `https://${value}`;
}

function getAutomationEvent(payload: ContactPayload) {
  return payload.event ?? "contact.created";
}

function buildEvolutionUrl(kind: "text" | "buttons" | "contact" | "media") {
  const directUrl = kind === "buttons"
    ? Deno.env.get("EVOLUTION_SEND_BUTTONS_URL")
    : kind === "contact"
      ? Deno.env.get("EVOLUTION_SEND_CONTACT_URL")
      : kind === "media"
        ? Deno.env.get("EVOLUTION_SEND_MEDIA_URL")
    : Deno.env.get("EVOLUTION_SEND_TEXT_URL");
  if (directUrl) return directUrl;

  const baseUrl = Deno.env.get("EVOLUTION_API_URL");
  const instanceName = Deno.env.get("EVOLUTION_INSTANCE_NAME");
  if (!baseUrl || !instanceName) {
    throw new Error("Missing EVOLUTION_API_URL or EVOLUTION_INSTANCE_NAME");
  }

  const pathTemplate = kind === "buttons"
    ? Deno.env.get("EVOLUTION_SEND_BUTTONS_PATH") ?? "/message/sendButtons/{instance}"
    : kind === "contact"
      ? Deno.env.get("EVOLUTION_SEND_CONTACT_PATH") ?? "/message/sendContact/{instance}"
      : kind === "media"
        ? Deno.env.get("EVOLUTION_SEND_MEDIA_PATH") ?? "/message/sendMedia/{instance}"
    : Deno.env.get("EVOLUTION_SEND_TEXT_PATH") ?? "/message/sendText/{instance}";
  const path = pathTemplate.replace("{instance}", encodeURIComponent(instanceName));
  const normalizedBase = baseUrl.replace(/\/+$/, "");
  return `${normalizedBase}${path.startsWith("/") ? path : `/${path}`}`;
}

function buildEvolutionHeaders() {
  const apiKey = Deno.env.get("EVOLUTION_API_KEY");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (apiKey) {
    headers.apikey = apiKey;
    headers.Authorization = `Bearer ${apiKey}`;
  }

  return headers;
}

async function sendWhatsAppText(recipientNumber: string, messageText: string) {
  const endpoint = buildEvolutionUrl("text");
  const headers = buildEvolutionHeaders();

  const payloads = [
    {
      number: recipientNumber,
      options: { delay: 1200, presence: "composing" },
      textMessage: { text: messageText },
    },
    {
      number: recipientNumber,
      text: messageText,
    },
    {
      to: recipientNumber,
      message: messageText,
    },
  ];

  let lastError = "Unknown Evolution API error";

  for (const payload of payloads) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    if (response.ok) return;

    const body = await response.text();
    lastError = `${response.status} ${response.statusText} - ${body}`;
  }

  throw new Error(`Evolution API request failed: ${lastError}`);
}

function parseInteractiveButtons(buttons: unknown): InteractiveButton[] {
  if (!Array.isArray(buttons)) return [];

  return buttons
    .map((button) => {
      if (!button || typeof button !== "object") return null;
      const record = button as Record<string, unknown>;
      const title = typeof record.title === "string" ? record.title.trim() : "";
      const displayText = typeof record.displayText === "string"
        ? record.displayText.trim()
        : title;
      const id = typeof record.id === "string" ? record.id.trim() : "";

      if (!title || !displayText || !id) return null;

      return { id, title, displayText };
    })
    .filter((button): button is InteractiveButton => Boolean(button))
    .slice(0, 3);
}

function buildButtonsFallbackText(params: {
  title?: string | null;
  description: string;
  footer?: string | null;
  buttons: InteractiveButton[];
}) {
  const lines = [
    params.title?.trim() || "",
    params.description.trim(),
    params.buttons.length
      ? params.buttons.map((button, index) => `${index + 1}. ${button.displayText}`).join("\n")
      : "",
    params.footer?.trim() || "",
  ].filter(Boolean);

  return lines.join("\n\n");
}

async function sendWhatsAppButtons(params: {
  recipientNumber: string;
  title: string;
  description: string;
  footer: string;
  buttons: InteractiveButton[];
}) {
  const endpoint = buildEvolutionUrl("buttons");
  const headers = buildEvolutionHeaders();

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      number: params.recipientNumber,
      title: params.title,
      description: params.description,
      footer: params.footer,
      buttons: params.buttons,
      delay: 1200,
      linkPreview: true,
    }),
  });

  if (response.ok) return;

  const body = await response.text();
  throw new Error(`Evolution sendButtons failed: ${response.status} ${response.statusText} - ${body}`);
}

function buildOfficialContactCard(template: WhatsAppTemplate | null): OfficialContactCard | null {
  if (!template?.send_official_contact) return null;

  const normalizedPhone = normalizeWhatsAppNumber(template.official_contact_phone);
  const fullName = template.official_contact_name?.trim() ?? "";

  if (!normalizedPhone || !fullName) return null;

  return {
    wuid: normalizedPhone,
    phoneNumber: `+${normalizedPhone}`,
    fullName,
    organization: template.official_contact_company?.trim() || undefined,
    email: template.official_contact_email?.trim() || undefined,
    url: normalizeUrl(template.official_contact_url),
  };
}

function buildMediaAttachment(template: WhatsAppTemplate | null): MediaAttachment | null {
  if (!template?.media_url?.trim()) return null;
  if (!template?.media_mime_type?.trim()) return null;
  if (!template?.media_file_name?.trim()) return null;

  const mediaType = template.media_type === "image" || template.media_type === "video"
    ? template.media_type
    : "document";

  return {
    media: normalizeUrl(template.media_url) ?? template.media_url.trim(),
    mediatype: mediaType,
    mimetype: template.media_mime_type.trim(),
    fileName: template.media_file_name.trim(),
  };
}

async function sendWhatsAppContact(recipientNumber: string, contactCard: OfficialContactCard) {
  const endpoint = buildEvolutionUrl("contact");
  const headers = buildEvolutionHeaders();
  const payloads = [
    {
      number: recipientNumber,
      contact: [contactCard],
      options: {
        delay: 1200,
        presence: "composing",
      },
    },
    {
      number: recipientNumber,
      contactMessage: [contactCard],
      options: {
        delay: 1200,
        presence: "composing",
      },
    },
  ];

  let lastError = "Unknown Evolution API error";

  for (const payload of payloads) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    if (response.ok) return;

    const body = await response.text();
    lastError = `${response.status} ${response.statusText} - ${body}`;
  }

  throw new Error(`Evolution sendContact failed: ${lastError}`);
}

async function sendWhatsAppMedia(params: {
  recipientNumber: string;
  attachment: MediaAttachment;
  caption: string;
}) {
  const endpoint = buildEvolutionUrl("media");
  const headers = buildEvolutionHeaders();

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      number: params.recipientNumber,
      mediatype: params.attachment.mediatype,
      mimetype: params.attachment.mimetype,
      caption: params.caption,
      media: params.attachment.media,
      fileName: params.attachment.fileName,
      delay: 1200,
      linkPreview: true,
    }),
  });

  if (response.ok) return;

  const body = await response.text();
  throw new Error(`Evolution sendMedia failed: ${response.status} ${response.statusText} - ${body}`);
}

async function findTemplate(supabase: any, payload: ContactPayload) {
  const { stage_id, funnel_id, project_id } = payload;

  if (stage_id) {
    const { data } = await supabase
      .from("whatsapp_templates")
      .select("*")
      .eq("active", true)
      .eq("stage_id", stage_id)
      .limit(1)
      .maybeSingle();
    if (data) return data;
  }

  if (funnel_id) {
    const { data } = await supabase
      .from("whatsapp_templates")
      .select("*")
      .eq("active", true)
      .eq("funnel_id", funnel_id)
      .is("stage_id", null)
      .limit(1)
      .maybeSingle();
    if (data) return data;
  }

  if (project_id) {
    const { data } = await supabase
      .from("whatsapp_templates")
      .select("*")
      .eq("active", true)
      .eq("project_id", project_id)
      .is("funnel_id", null)
      .is("stage_id", null)
      .limit(1)
      .maybeSingle();
    if (data) return data;
  }

  const { data } = await supabase
    .from("whatsapp_templates")
    .select("*")
    .eq("active", true)
    .eq("is_default", true)
    .limit(1)
    .maybeSingle();

  return data;
}

async function fetchTemplateById(supabase: any, templateId?: string | null) {
  if (!templateId) return null;

  const { data, error } = await supabase
    .from("whatsapp_templates")
    .select("*")
    .eq("id", templateId)
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data as WhatsAppTemplate | null;
}

async function findAutomationRule(supabase: any, payload: ContactPayload, recipientType: "contact" | "responsibles") {
  const automationEvent = getAutomationEvent(payload);

  let { data, error } = await supabase
    .from("automation_rules")
    .select("*")
    .eq("active", true)
    .eq("event", automationEvent)
    .eq("recipient_type", recipientType)
    .eq("channel", "whatsapp");

  if (error && String(error.message || "").toLowerCase().includes("channel")) {
    const fallback = await supabase
      .from("automation_rules")
      .select("*")
      .eq("active", true)
      .eq("event", automationEvent)
      .eq("recipient_type", recipientType);
    data = fallback.data;
    error = fallback.error;
  }

  if (error) throw error;

  const rules: AutomationRule[] = data ?? [];
  const matches = rules.filter((rule) => {
    if (rule.project_id && rule.project_id !== payload.project_id) return false;
    if (rule.funnel_id && rule.funnel_id !== payload.funnel_id) return false;
    if (rule.stage_id && rule.stage_id !== payload.stage_id) return false;
    return true;
  });

  matches.sort((a, b) => {
    const scoreA = Number(Boolean(a.project_id)) + Number(Boolean(a.funnel_id)) + Number(Boolean(a.stage_id));
    const scoreB = Number(Boolean(b.project_id)) + Number(Boolean(b.funnel_id)) + Number(Boolean(b.stage_id));
    return scoreB - scoreA;
  });

  return matches[0] ?? null;
}

async function findControlUsers(supabase: any, funnel_id?: string, project_id?: string) {
  let controlUserIds: string[] = [];

  if (funnel_id) {
    const { data } = await supabase
      .from("control_user_assignments")
      .select("control_user_id")
      .eq("funnel_id", funnel_id);
    if (data?.length) controlUserIds = data.map((assignment: any) => assignment.control_user_id);
  }

  if (!controlUserIds.length && project_id) {
    const { data } = await supabase
      .from("control_user_assignments")
      .select("control_user_id")
      .eq("project_id", project_id)
      .is("funnel_id", null);
    if (data?.length) controlUserIds = data.map((assignment: any) => assignment.control_user_id);
  }

  if (!controlUserIds.length) {
    const { data } = await supabase
      .from("control_user_assignments")
      .select("control_user_id")
      .is("project_id", null)
      .is("funnel_id", null);
    if (data?.length) controlUserIds = data.map((assignment: any) => assignment.control_user_id);
  }

  if (!controlUserIds.length) return [];

  const { data: controlUsers } = await supabase
    .from("control_users")
    .select("*")
    .in("id", controlUserIds)
    .eq("active", true)
    .not("whatsapp_number", "is", null)
    .neq("whatsapp_number", "");

  return controlUsers ?? [];
}

async function fetchContactContext(supabase: any, payload: ContactPayload) {
  const { data: contact, error: contactError } = await supabase
    .from("contacts")
    .select("*")
    .eq("id", payload.contact_id)
    .limit(1)
    .maybeSingle();

  if (contactError) throw contactError;

  let institutionName = "";
  if (contact?.institution_id) {
    const { data: institution, error: institutionError } = await supabase
      .from("institutions")
      .select("name")
      .eq("id", contact.institution_id)
      .limit(1)
      .maybeSingle();
    if (institutionError) throw institutionError;
    institutionName = institution?.name ?? "";
  }

  let stageName = "";
  if (payload.stage_id) {
    const { data: stage, error: stageError } = await supabase
      .from("funnel_columns")
      .select("name")
      .eq("id", payload.stage_id)
      .limit(1)
      .maybeSingle();
    if (stageError) throw stageError;
    stageName = stage?.name ?? "";
  }

  const vars: Record<string, string> = {
    "contact.name": payload.contact_name || contact?.name || "",
    "contact.email": payload.contact_email || contact?.email || "",
    "contact.phone": payload.contact_phone || contact?.phone || "",
    "funnel.name": payload.funnel_name || "",
    "project.name": payload.project_name || "",
    "stage.name": stageName,
    "institution.name": institutionName,
  };

  if (contact) {
    for (const [key, value] of Object.entries(contact)) {
      vars[`contact.${key}`] = normalizeValue(value);
    }
  }

  for (const [key, value] of Object.entries(payload.extra_vars ?? {})) {
    vars[key] = normalizeValue(value);
  }

  return { vars };
}

function buildFallbackContactMessage(event: string, vars: Record<string, string>) {
  if (event === "contact.birthday") {
    return `Ola ${vars["contact.name"] || "amigo(a)"}! Feliz aniversario! Que seja um dia de paz, alegria e muitas bencaos.`;
  }

  return null;
}

function buildFallbackResponsibleMessage(event: string, vars: Record<string, string>, payload: ContactPayload) {
  if (event === "contact.birthday") {
    return `Hoje e aniversario de ${vars["contact.name"] || payload.contact_name}.${payload.funnel_name ? `\nFunil: ${payload.funnel_name}` : ""}${payload.project_name ? `\nProjeto: ${payload.project_name}` : ""}${vars["contact.phone"] ? `\nTelefone: ${vars["contact.phone"]}` : ""}`;
  }

  const phoneLabel = payload.contact_phone || vars["contact.phone"] || "sem telefone";
  const emailLine = payload.contact_email ? `\nE-mail: ${payload.contact_email}` : "";
  return `Novo contato: ${payload.contact_name}\nTelefone: ${phoneLabel}${emailLine}${payload.funnel_name ? `\nFunil: ${payload.funnel_name}` : ""}${payload.project_name ? `\nProjeto: ${payload.project_name}` : ""}`;
}

async function sendAndLogWhatsApp(params: {
  supabase: any;
  contactId: string;
  templateId: string | null;
  template: WhatsAppTemplate | null;
  to: string;
  messageText: string;
}) {
  const { supabase, contactId, templateId, template, to, messageText } = params;

  let status = "sent";
  let errorMessage: string | null = null;
  let loggedMessage = messageText;

  try {
    const buttons = parseInteractiveButtons(template?.buttons);
    const attachment = template?.send_media_attachment ? buildMediaAttachment(template) : null;
    const shouldTryButtons = template?.delivery_type === "buttons"
      && Boolean(template?.interactive_title?.trim())
      && Boolean(template?.interactive_footer?.trim())
      && buttons.length > 0;

    if (attachment) {
      await sendWhatsAppMedia({
        recipientNumber: to,
        attachment,
        caption: messageText,
      });
      loggedMessage = `${messageText}\n\n[Anexo enviado: ${attachment.fileName}]`;

      if (shouldTryButtons) {
        try {
          await sendWhatsAppButtons({
            recipientNumber: to,
            title: template?.interactive_title?.trim() ?? "",
            description: messageText,
            footer: template?.interactive_footer?.trim() ?? "",
            buttons,
          });
        } catch (buttonError) {
          console.warn(`sendButtons falhou para ${to} apos envio de anexo.`, buttonError);
        }
      }
    } else if (shouldTryButtons) {
      try {
        await sendWhatsAppButtons({
          recipientNumber: to,
          title: template?.interactive_title?.trim() ?? "",
          description: messageText,
          footer: template?.interactive_footer?.trim() ?? "",
          buttons,
        });
        loggedMessage = buildButtonsFallbackText({
          title: template?.interactive_title ?? "",
          description: messageText,
          footer: template?.interactive_footer ?? "",
          buttons,
        });
      } catch (buttonError) {
        console.warn(`sendButtons falhou para ${to}; voltando para texto simples.`, buttonError);
        loggedMessage = buildButtonsFallbackText({
          title: template?.interactive_title ?? "",
          description: messageText,
          footer: template?.interactive_footer ?? "",
          buttons,
        });
        await sendWhatsAppText(to, loggedMessage);
      }
    } else {
      await sendWhatsAppText(to, messageText);
    }

    const officialContactCard = buildOfficialContactCard(template);
    if (officialContactCard) {
      await sendWhatsAppContact(to, officialContactCard);
    }

    console.log(`WhatsApp sent to ${to}`);
  } catch (error) {
    status = "error";
    errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error(`Failed to send WhatsApp to ${to}:`, errorMessage);
  }

  await supabase.from("whatsapp_logs").insert({
    contact_id: contactId,
    template_id: templateId,
    recipient_phone: to,
    message_text: loggedMessage,
    status,
    error: errorMessage,
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const payload: ContactPayload = await req.json();
    const automationEvent = getAutomationEvent(payload);
    const {
      contact_id,
      contact_phone,
      funnel_id,
      project_id,
      whatsapp_template_id_override,
      skip_contact,
      skip_responsibles,
    } = payload;

    const { vars } = await fetchContactContext(supabase, payload);

    const contactRule = whatsapp_template_id_override ? null : await findAutomationRule(supabase, payload, "contact");
    const contactTemplate: WhatsAppTemplate | null = whatsapp_template_id_override
      ? await fetchTemplateById(supabase, whatsapp_template_id_override)
      : contactRule?.whatsapp_template_id
        ? await fetchTemplateById(supabase, contactRule.whatsapp_template_id)
      : automationEvent === "contact.created"
        ? await findTemplate(supabase, payload)
        : null;

    const normalizedContactPhone = normalizeWhatsAppNumber(contact_phone);
    const contactMessage = contactTemplate
      ? replaceVariables(contactTemplate.body_text, vars)
      : buildFallbackContactMessage(automationEvent, vars);

    if (!skip_contact && contactMessage && normalizedContactPhone) {
      await sendAndLogWhatsApp({
        supabase,
        contactId: contact_id,
        templateId: contactTemplate?.id ?? null,
        template: contactTemplate,
        to: normalizedContactPhone,
        messageText: contactMessage,
      });
    } else if (!skip_contact && !contactMessage) {
      console.log(`No WhatsApp message configured for event ${automationEvent} to contact`);
    } else if (!skip_contact) {
      console.log("Contact has no valid WhatsApp number; continuing with internal alerts only");
    }

    if (skip_responsibles) {
      return new Response(
        JSON.stringify({ success: true, template_used: contactTemplate?.name ?? null }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const controlUsers = await findControlUsers(supabase, funnel_id, project_id);
    const responsibleRule = await findAutomationRule(supabase, payload, "responsibles");
    const responsibleTemplate: WhatsAppTemplate | null = responsibleRule?.whatsapp_template_id
      ? await fetchTemplateById(supabase, responsibleRule.whatsapp_template_id)
      : null;

    for (const controlUser of controlUsers) {
      const responsiblePhone = normalizeWhatsAppNumber(controlUser.whatsapp_number);
      if (!responsiblePhone) continue;

      const message = responsibleTemplate
        ? replaceVariables(responsibleTemplate.body_text, vars)
        : buildFallbackResponsibleMessage(automationEvent, vars, payload);

      if (!message) continue;

      await sendAndLogWhatsApp({
        supabase,
        contactId: contact_id,
        templateId: responsibleTemplate?.id ?? null,
        template: responsibleTemplate,
        to: responsiblePhone,
        messageText: message,
      });
    }

    return new Response(
      JSON.stringify({ success: true, template_used: contactTemplate?.name ?? null }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
