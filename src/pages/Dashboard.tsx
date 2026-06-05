import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowRight, Kanban, Tags, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchDashboardMetrics } from "@/lib/dashboard";

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-metrics"],
    queryFn: fetchDashboardMetrics,
  });

  if (isLoading) {
    return <p className="p-6 text-muted-foreground">Carregando dashboard...</p>;
  }

  if (!data) return null;

  const sortedFunnelMetrics = [...data.funnelMetrics].sort((left, right) => right.totalContacts - left.totalContacts);
  const topFunnel = sortedFunnelMetrics[0];

  return (
    <div className="space-y-4 lg:space-y-5">
      <div className="grid gap-3 md:grid-cols-3">
        <Card className="border-border/70">
          <CardContent className="flex items-start justify-between gap-3 px-4 py-4">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Contatos</p>
              <p className="text-3xl font-bold tracking-tight text-foreground">{data.totalContacts}</p>
              <p className="text-sm text-muted-foreground">registros na base</p>
            </div>
            <Users className="h-5 w-5 text-primary" />
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardContent className="flex items-start justify-between gap-3 px-4 py-4">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Novos hoje</p>
              <p className="text-3xl font-bold tracking-tight text-foreground">{data.newContactsToday}</p>
              <p className="text-sm text-muted-foreground">entradas recentes</p>
            </div>
            <Users className="h-5 w-5 text-primary" />
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardContent className="flex items-start justify-between gap-3 px-4 py-4">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Funis</p>
              <p className="text-3xl font-bold tracking-tight text-foreground">{data.totalFunnels}</p>
              <p className="text-sm text-muted-foreground">jornadas configuradas</p>
            </div>
            <Kanban className="h-5 w-5 text-primary" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.8fr]">
        <Card className="border-border/70">
          <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
            <div className="space-y-1">
              <CardTitle className="text-base">Distribuicao por funil</CardTitle>
              <p className="text-sm text-muted-foreground">Volume de contatos em cada jornada ativa.</p>
            </div>
            <Kanban className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            {sortedFunnelMetrics.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/70 bg-background/60 px-4 py-6 text-sm text-muted-foreground">
                Nenhum funil cadastrado.
              </div>
            ) : (
              sortedFunnelMetrics.map((metric) => {
                const percentage = data.totalContacts ? Math.round((metric.totalContacts / data.totalContacts) * 100) : 0;

                return (
                  <div key={metric.funnelId} className="space-y-2 rounded-2xl border border-border/60 bg-background/65 px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{metric.funnelName}</p>
                        <p className="text-sm text-muted-foreground">{percentage}% da base</p>
                      </div>
                      <p className="text-xl font-bold tracking-tight text-foreground">{metric.totalContacts}</p>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${data.totalContacts ? Math.max((metric.totalContacts / data.totalContacts) * 100, 4) : 4}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Atalhos</CardTitle>
            <p className="text-sm text-muted-foreground">Acesse apenas os modulos mantidos na V1.</p>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Button asChild variant="outline" className="h-auto justify-between rounded-2xl px-4 py-4 text-left">
              <Link to="/crm/contatos">
                <span>
                  <span className="block text-sm font-medium text-foreground">Contatos</span>
                  <span className="block text-xs text-muted-foreground">abrir base de relacionamento</span>
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-auto justify-between rounded-2xl px-4 py-4 text-left">
              <Link to="/crm/funis">
                <span>
                  <span className="block text-sm font-medium text-foreground">Funis</span>
                  <span className="block text-xs text-muted-foreground">
                    {topFunnel ? `${topFunnel.totalContacts} contatos no maior funil` : "acompanhar jornadas"}
                  </span>
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-auto justify-between rounded-2xl px-4 py-4 text-left">
              <Link to="/tags">
                <span>
                  <span className="block text-sm font-medium text-foreground">Tags</span>
                  <span className="block text-xs text-muted-foreground">classificar contatos</span>
                </span>
                <Tags className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
