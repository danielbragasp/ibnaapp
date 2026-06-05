import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { APP_AREAS, normalizeAreaList } from "@/lib/access-control";

export default function SettingsPage() {
  const { data: profiles, isLoading: loadingProfiles } = useQuery({
    queryKey: ["profiles-for-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, user_id, display_name, email").order("display_name");
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: userRoles } = useQuery({
    queryKey: ["user-roles-for-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("user_id, role");
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: userAccessOverrides } = useQuery({
    queryKey: ["user-access-overrides"],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_access_overrides").select("user_id, allowed_areas, can_manage_users");
      if (error) throw error;
      return data ?? [];
    },
  });

  const rolesByUserId = useMemo(() => {
    const map = new Map<string, string>();
    (userRoles ?? []).forEach((role) => {
      if (role.role === "admin") map.set(role.user_id, "admin");
    });
    return map;
  }, [userRoles]);

  const overridesByUserId = useMemo(() => {
    return new Map((userAccessOverrides ?? []).map((override) => [override.user_id, override]));
  }, [userAccessOverrides]);

  if (loadingProfiles) {
    return <p className="p-6 text-muted-foreground">Carregando configuracoes...</p>;
  }

  return (
    <div className="space-y-5 p-4 md:p-6">
      <Card className="border-border/70">
        <CardContent className="flex flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <Badge variant="outline" className="w-fit">
              Configuracoes V1
            </Badge>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Usuarios e permissoes</h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Visao tecnica das contas existentes e das areas liberadas apos a limpeza da Fase 0.
              </p>
            </div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ShieldCheck className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/70">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4 text-primary" />
            Usuarios
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(profiles ?? []).length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/70 px-4 py-8 text-center text-sm text-muted-foreground">
              Nenhum usuario encontrado.
            </div>
          ) : (
            (profiles ?? []).map((profile) => {
              const role = rolesByUserId.get(profile.user_id) ?? "operator";
              const override = overridesByUserId.get(profile.user_id);
              const allowedAreas = normalizeAreaList(override?.allowed_areas);

              return (
                <div key={profile.id} className="rounded-2xl border border-border/70 bg-background/72 px-4 py-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-medium text-foreground">{profile.display_name || "Sem nome"}</p>
                      <p className="truncate text-sm text-muted-foreground">{profile.email || "Email nao informado"}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant={role === "admin" ? "default" : "secondary"}>{role === "admin" ? "admin" : "operator"}</Badge>
                      {override?.can_manage_users ? <Badge variant="outline">gerencia usuarios</Badge> : null}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {APP_AREAS.filter((area) => allowedAreas.includes(area.key)).map((area) => (
                      <Badge key={area.key} variant="outline">
                        {area.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
