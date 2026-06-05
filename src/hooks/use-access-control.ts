import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  type AppAreaKey,
  type ContactFieldKey,
  DEFAULT_ALLOWED_AREAS,
  DEFAULT_VISIBLE_CONTACT_FIELDS,
  normalizeAreaList,
  normalizeContactFieldList,
} from "@/lib/access-control";

export function useAccessControl() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["user-access-control", user?.id],
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const [{ data: roles, error: roleError }, { data: override, error: overrideError }] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", user!.id),
        supabase.from("user_access_overrides").select("*").eq("user_id", user!.id).maybeSingle(),
      ]);

      if (roleError) throw roleError;
      if (overrideError) throw overrideError;

      return {
        roles: roles ?? [],
        override,
      };
    },
  });

  return useMemo(() => {
    const roles = data?.roles ?? [];
    const isAdmin = roles.some((item) => item.role === "admin");
    const allowedAreas = isAdmin
      ? [...DEFAULT_ALLOWED_AREAS]
      : normalizeAreaList(data?.override?.allowed_areas);
    const visibleContactFields = isAdmin
      ? [...DEFAULT_VISIBLE_CONTACT_FIELDS]
      : normalizeContactFieldList(data?.override?.visible_contact_fields);
    const canManageUsers = isAdmin || Boolean(data?.override?.can_manage_users);

    const allowedAreaSet = new Set<AppAreaKey>(allowedAreas);
    const visibleContactFieldSet = new Set<ContactFieldKey>(visibleContactFields);

    return {
      isLoading,
      isAdmin,
      role: isAdmin ? "admin" : "user",
      canManageUsers,
      allowedAreas,
      visibleContactFields,
      canAccessArea: (area: AppAreaKey) => isAdmin || allowedAreaSet.has(area),
      canViewContactField: (field: ContactFieldKey) => isAdmin || visibleContactFieldSet.has(field),
    };
  }, [data, isLoading]);
}
