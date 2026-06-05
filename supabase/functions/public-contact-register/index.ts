import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const LGPD_REQUIRED_MESSAGE = "Para continuar, é necessário aceitar a Política de Privacidade.";

type LgpdConsentPayload = {
  accepted?: boolean;
  policy_url?: string;
  policy_version?: string;
  acceptance_text?: string;
  form_url?: string;
};

type RequestBody = {
  contact?: Record<string, unknown>;
  funnel_id?: string;
  column_id?: string;
  create_funnel_entry?: boolean;
  institution?: {
    name?: string;
    members_count?: number | null;
    zip_code?: string | null;
    address?: string | null;
    neighborhood?: string | null;
    city?: string | null;
    state?: string | null;
  } | null;
  lgpd?: LgpdConsentPayload;
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function normalizeBrazilianPhone(phone: unknown) {
  if (typeof phone !== "string") return "";

  let digits = phone.replace(/\D/g, "");
  if (!digits) return "";

  if (!digits.startsWith("55")) {
    digits = `55${digits}`;
  }

  if (digits.length !== 13) return "";

  const mobile = digits.slice(4);
  if (!mobile.startsWith("9") || mobile.length !== 9) return "";

  return `+${digits}`;
}

function nullableText(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
}

function getClientIp(req: Request) {
  const forwardedFor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return req.headers.get("cf-connecting-ip")?.trim()
    || req.headers.get("x-real-ip")?.trim()
    || forwardedFor
    || null;
}

function validateLgpd(lgpd: LgpdConsentPayload | undefined) {
  if (!lgpd?.accepted) throw new Error(LGPD_REQUIRED_MESSAGE);
  if (!nullableText(lgpd.policy_url) || !nullableText(lgpd.policy_version) || !nullableText(lgpd.acceptance_text)) {
    throw new Error("Não foi possível registrar o aceite da Política de Privacidade.");
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const body = (await req.json()) as RequestBody;
    validateLgpd(body.lgpd);

    const contact = body.contact ?? {};
    const name = nullableText(contact.name);
    const phone = normalizeBrazilianPhone(contact.phone);

    if (!name) return json({ error: "Nome é obrigatório." }, 400);
    if (!phone) return json({ error: "Telefone inválido. Use +55 DDD + 9 dígitos." }, 400);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      return json({ error: "Cadastro indisponível." }, 500);
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    let institutionId: string | null = null;
    const institutionName = nullableText(body.institution?.name);
    if (institutionName) {
      const { data: existingInstitution, error: existingInstitutionError } = await supabase
        .from("institutions")
        .select("id")
        .ilike("name", institutionName)
        .limit(1)
        .maybeSingle();
      if (existingInstitutionError) throw existingInstitutionError;

      if (existingInstitution?.id) {
        institutionId = existingInstitution.id;
      } else {
        const { data: insertedInstitution, error: institutionError } = await supabase
          .from("institutions")
          .insert({
            name: institutionName,
            type: "igreja",
            members_count: body.institution?.members_count ?? null,
            zip_code: nullableText(body.institution?.zip_code),
            address: nullableText(body.institution?.address),
            neighborhood: nullableText(body.institution?.neighborhood),
            city: nullableText(body.institution?.city),
            state: nullableText(body.institution?.state),
          })
          .select("id")
          .single();
        if (institutionError) throw institutionError;
        institutionId = insertedInstitution.id;
      }
    }

    const now = new Date().toISOString();
    const contactPayload: Record<string, unknown> = {
      name,
      phone,
      birthday: nullableText(contact.birthday),
      email: nullableText(contact.email),
      church: institutionName ?? nullableText(contact.church),
      institution_id: institutionId,
      zip_code: nullableText(contact.zip_code),
      address: nullableText(contact.address),
      neighborhood: nullableText(contact.neighborhood),
      city: nullableText(contact.city),
      state: nullableText(contact.state),
      church_role: nullableText(contact.church_role),
      instagram: nullableText(contact.instagram),
      spouse_name: nullableText(contact.spouse_name),
      church_members_count: typeof contact.church_members_count === "number" ? contact.church_members_count : null,
      area_of_work: nullableText(contact.area_of_work),
      notes: nullableText(contact.notes),
      first_contact_date: nullableText(contact.first_contact_date) ?? now.split("T")[0],
      last_contact_at: now,
      utm_source: nullableText(contact.utm_source),
      utm_medium: nullableText(contact.utm_medium),
      utm_campaign: nullableText(contact.utm_campaign),
    };

    const { data: existingContact, error: existingContactError } = await supabase
      .from("contacts")
      .select("id")
      .eq("phone", phone)
      .limit(1)
      .maybeSingle();
    if (existingContactError) throw existingContactError;

    let contactId: string;
    if (existingContact?.id) {
      contactId = existingContact.id;
      const updatePayload: Record<string, unknown> = {
        name,
        email: contactPayload.email,
        birthday: contactPayload.birthday,
        last_contact_at: now,
        utm_source: contactPayload.utm_source,
        utm_medium: contactPayload.utm_medium,
        utm_campaign: contactPayload.utm_campaign,
      };

      for (const field of [
        "church",
        "institution_id",
        "zip_code",
        "address",
        "neighborhood",
        "city",
        "state",
        "church_role",
        "instagram",
        "spouse_name",
        "church_members_count",
        "area_of_work",
        "notes",
      ]) {
        if (contactPayload[field] !== null && contactPayload[field] !== undefined) {
          updatePayload[field] = contactPayload[field];
        }
      }

      const { error: updateError } = await supabase.from("contacts").update(updatePayload).eq("id", contactId);
      if (updateError) throw updateError;
    } else {
      contactId = crypto.randomUUID();
      const { error: insertError } = await supabase.from("contacts").insert({ id: contactId, ...contactPayload });
      if (insertError) throw insertError;
    }

    let createdFunnelContact = false;
    if (body.create_funnel_entry && body.funnel_id && body.column_id) {
      const { error: contactFunnelError } = await supabase.from("contact_funnel").insert({
        contact_id: contactId,
        funnel_id: body.funnel_id,
        column_id: body.column_id,
      });

      if (contactFunnelError) {
        if (contactFunnelError.code !== "23505") throw contactFunnelError;
      } else {
        createdFunnelContact = true;
      }
    }

    const { error: lgpdError } = await supabase.rpc("record_lgpd_consent", {
      p_entity_type: "contact",
      p_entity_id: contactId,
      p_contact_id: contactId,
      p_policy_url: body.lgpd!.policy_url,
      p_policy_version: body.lgpd!.policy_version,
      p_acceptance_text: body.lgpd!.acceptance_text,
      p_form_url: body.lgpd!.form_url ?? null,
      p_user_agent: req.headers.get("user-agent"),
      p_ip_address: getClientIp(req),
      p_source: "cadastro",
    });
    if (lgpdError) {
      console.error("public-contact-register LGPD error", lgpdError);
      return json({ error: "Cadastro realizado, mas não foi possível registrar o aceite LGPD." }, 500);
    }

    return json({ contact_id: contactId, created_funnel_contact: createdFunnelContact, phone });
  } catch (error) {
    console.error("public-contact-register error", error);
    const message = error instanceof Error ? error.message : "Erro ao cadastrar";
    return json({ error: message }, message === LGPD_REQUIRED_MESSAGE ? 400 : 500);
  }
});
