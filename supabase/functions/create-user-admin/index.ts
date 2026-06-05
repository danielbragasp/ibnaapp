import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type CreateUserPayload = {
  display_name: string;
  email: string;
  password: string;
  role: "admin" | "user";
  allowed_areas: string[];
  visible_contact_fields: string[];
  visible_institution_fields: string[];
  can_manage_users: boolean;
};

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Authorization header missing" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const token = authHeader.replace("Bearer ", "").trim();
    const {
      data: { user: requester },
      error: requesterError,
    } = await supabase.auth.getUser(token);

    if (requesterError || !requester) {
      return new Response(JSON.stringify({ error: "Unauthorized requester" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const [{ data: roles, error: rolesError }, { data: override, error: overrideError }] = await Promise.all([
      supabase.from("user_roles").select("role").eq("user_id", requester.id),
      supabase.from("user_access_overrides").select("can_manage_users").eq("user_id", requester.id).maybeSingle(),
    ]);

    if (rolesError) throw rolesError;
    if (overrideError) throw overrideError;

    const requesterIsAdmin = (roles ?? []).some((item) => item.role === "admin");
    const requesterCanManageUsers = requesterIsAdmin || Boolean(override?.can_manage_users);

    if (!requesterCanManageUsers) {
      return new Response(JSON.stringify({ error: "Insufficient permissions" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const payload = await req.json() as Partial<CreateUserPayload>;
    const displayName = String(payload.display_name ?? "").trim();
    const email = String(payload.email ?? "").trim().toLowerCase();
    const password = String(payload.password ?? "").trim();
    const role = payload.role === "admin" ? "admin" : "user";
    const allowedAreas = normalizeStringArray(payload.allowed_areas);
    const visibleContactFields = normalizeStringArray(payload.visible_contact_fields);
    const visibleInstitutionFields = normalizeStringArray(payload.visible_institution_fields);
    const canManageUsers = role === "admin" ? true : Boolean(payload.can_manage_users);

    if (!requesterIsAdmin && (role === "admin" || canManageUsers)) {
      return new Response(JSON.stringify({ error: "Only admins can grant admin or user-management privileges" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!displayName || !email || !password) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (password.length < 6) {
      return new Response(JSON.stringify({ error: "Password must be at least 6 characters" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: createdUserData, error: createUserError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        display_name: displayName,
      },
    });

    if (createUserError || !createdUserData.user) {
      throw createUserError ?? new Error("Failed to create user");
    }

    const createdUser = createdUserData.user;

    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        user_id: createdUser.id,
        display_name: displayName,
        email,
      },
      { onConflict: "user_id" },
    );
    if (profileError) throw profileError;

    if (role === "admin") {
      const { error: roleError } = await supabase.from("user_roles").insert({
        user_id: createdUser.id,
        role: "admin",
      });
      if (roleError) throw roleError;
    }

    const { error: overrideSaveError } = await supabase.from("user_access_overrides").upsert(
      {
        user_id: createdUser.id,
        allowed_areas: allowedAreas,
        visible_contact_fields: visibleContactFields,
        visible_institution_fields: visibleInstitutionFields,
        can_manage_users: canManageUsers,
      },
      { onConflict: "user_id" },
    );
    if (overrideSaveError) throw overrideSaveError;

    return new Response(
      JSON.stringify({
        success: true,
        user_id: createdUser.id,
        email,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      },
    );
  }
});
