import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Bell, CheckCheck, CircleDot, Kanban, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface AlertCenterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function getAlertIcon(eventType: string) {
  if (eventType === "new_contact") return UserPlus;
  return Kanban;
}

export function AlertCenterSheet({ open, onOpenChange }: AlertCenterSheetProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: alerts, isLoading } = useQuery({
    queryKey: ["user-alerts", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_alerts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return data ?? [];
    },
  });

  const markAsRead = useMutation({
    mutationFn: async (alertId: string) => {
      const { error } = await supabase.from("user_alerts").update({ read_at: new Date().toISOString() }).eq("id", alertId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-alerts", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["user-alerts-unread-count", user?.id] });
    },
  });

  const markAllAsRead = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("user_alerts")
        .update({ read_at: new Date().toISOString() })
        .is("read_at", null);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-alerts", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["user-alerts-unread-count", user?.id] });
    },
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full border-l border-border/70 bg-[linear-gradient(180deg,hsl(var(--background)),hsl(var(--card))/0.98)] p-0 text-foreground backdrop-blur-xl sm:max-w-xl"
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-border/70 bg-[hsl(var(--background))/0.84] px-6 py-5">
            <SheetHeader className="space-y-1 text-left">
              <div className="flex items-center justify-between gap-3 pr-10">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border/70 bg-background/80 shadow-[0_12px_24px_rgba(15,23,42,0.12)]">
                    <Bell className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <SheetTitle className="text-xl text-foreground">Alertas</SheetTitle>
                    <SheetDescription className="text-foreground/72 dark:text-foreground/78">
                      Novos leads e mudancas de etapa dos funis onde voce recebe acompanhamento.
                    </SheetDescription>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => markAllAsRead.mutate()}
                  disabled={!alerts?.some((alert) => !alert.read_at) || markAllAsRead.isPending}
                >
                  <CheckCheck className="h-4 w-4" />
                  Marcar tudo
                </Button>
              </div>
            </SheetHeader>
          </div>

          <ScrollArea className="flex-1">
            <div className="space-y-3 bg-[radial-gradient(circle_at_top_right,hsl(var(--primary))/0.08,transparent_22%),radial-gradient(circle_at_bottom_left,hsl(var(--brand-green))/0.06,transparent_22%)] p-4">
              {isLoading ? (
                <div className="rounded-[24px] border border-border/70 bg-background/78 p-5 text-sm text-foreground/72 shadow-[0_14px_28px_rgba(15,23,42,0.08)]">
                  Carregando alertas...
                </div>
              ) : alerts && alerts.length > 0 ? (
                alerts.map((alert) => {
                  const Icon = getAlertIcon(alert.event_type);
                  const unread = !alert.read_at;

                  return (
                    <button
                      key={alert.id}
                      type="button"
                      className={cn(
                        "w-full rounded-[24px] border p-4 text-left transition-all",
                        unread
                          ? "border-primary/20 bg-[linear-gradient(135deg,hsl(var(--primary))/0.14,hsl(var(--brand-green))/0.10)] shadow-[0_16px_32px_rgba(15,76,129,0.14)]"
                          : "border-border/70 bg-background/72 shadow-[0_14px_28px_rgba(15,23,42,0.08)]",
                      )}
                      onClick={() => {
                        if (unread) markAsRead.mutate(alert.id);
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-border/70 bg-background/80">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-medium text-foreground">{alert.title}</p>
                            {unread && <CircleDot className="mt-1 h-3.5 w-3.5 shrink-0 text-primary" />}
                          </div>
                          <p className="mt-1 text-sm leading-6 text-foreground/82 dark:text-foreground/84">{alert.message}</p>
                          <p className="mt-3 text-xs text-foreground/56 dark:text-foreground/62">
                            {formatDistanceToNow(new Date(alert.created_at), {
                              addSuffix: true,
                              locale: ptBR,
                            })}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="rounded-[28px] border border-dashed border-border/70 bg-[linear-gradient(180deg,hsl(var(--background))/0.96,hsl(var(--card))/0.92)] p-6 text-center shadow-[0_18px_40px_rgba(15,23,42,0.12)]">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] border border-border/70 bg-background/90 shadow-[0_12px_24px_rgba(15,23,42,0.10)]">
                    <Bell className="h-6 w-6 text-primary" />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-foreground">Nenhum alerta por enquanto</p>
                  <p className="mt-1 text-sm leading-6 text-foreground/72 dark:text-foreground/78">
                    Quando novos contatos entrarem nos seus funis ou mudarem de etapa, eles aparecem aqui.
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}
