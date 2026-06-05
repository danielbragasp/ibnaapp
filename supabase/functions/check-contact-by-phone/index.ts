import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type RequestBody = {
  phone?: string;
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const { phone } = (await req.json()) as RequestBody;
    const normalizedPhone = normalizeBrazilianPhone(phone);

    if (!normalizedPhone) {
      return json({ error: "A valid Brazilian mobile phone is required" }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      return json({ error: "Supabase environment is not configured" }, 500);
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data, error } = await supabase
      .from("contacts")
      .select("id")
      .eq("phone", normalizedPhone)
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("check-contact-by-phone error", error);
      return json({ error: "Unable to check contact" }, 500);
    }

    if (!data) {
      return json({ exists: false });
    }

    return json({ exists: true, id: data.id });
  } catch (error) {
    console.error("check-contact-by-phone unexpected error", error);
    return json({ error: "Unexpected error" }, 500);
  }
});
