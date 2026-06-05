import { differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";

export type ContactStatus = "Ativo" | "Morno" | "Frio" | "Prioritario";

const STATUS_CONFIG: Record<ContactStatus, { color: string; bgClass: string }> = {
  Ativo: {
    color: "bg-heat-green",
    bgClass: "border border-heat-green/20 bg-heat-green/15 text-emerald-700 dark:text-emerald-300",
  },
  Morno: {
    color: "bg-heat-yellow",
    bgClass: "border border-heat-yellow/20 bg-heat-yellow/15 text-amber-700 dark:text-amber-300",
  },
  Frio: {
    color: "bg-heat-red",
    bgClass: "border border-heat-red/20 bg-heat-red/15 text-rose-700 dark:text-rose-300",
  },
  Prioritario: {
    color: "bg-primary",
    bgClass: "border border-primary/20 bg-primary/15 text-primary",
  },
};

export function getContactStatus(lastContactAt: string | null, manualStatus: string | null): ContactStatus {
  if (manualStatus === "Priorit\u00E1rio") return "Prioritario";
  if (manualStatus === "Prioritario") return "Prioritario";
  if (manualStatus && manualStatus in STATUS_CONFIG) return manualStatus as ContactStatus;
  const days = lastContactAt ? differenceInDays(new Date(), new Date(lastContactAt)) : 999;
  if (days <= 15) return "Ativo";
  if (days <= 30) return "Morno";
  return "Frio";
}

interface HeatIndicatorProps {
  lastContactAt: string | null;
  manualStatus?: string | null;
  showLabel?: boolean;
  className?: string;
}

export function HeatIndicator({ lastContactAt, manualStatus, showLabel = false, className }: HeatIndicatorProps) {
  const days = lastContactAt ? differenceInDays(new Date(), new Date(lastContactAt)) : 999;
  const status = getContactStatus(lastContactAt, manualStatus ?? null);
  const config = STATUS_CONFIG[status];

  return (
    <div className={cn("flex items-center gap-1.5", className)} title={`${status} - ${days} dias`}>
      <div className={cn("h-2.5 w-2.5 rounded-full shadow-[0_0_0_4px_hsl(var(--background))]", config.color)} />
      {showLabel ? (
        <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]", config.bgClass)}>
          {status}
        </span>
      ) : (
        <span className="text-xs font-medium text-muted-foreground">{days}d</span>
      )}
    </div>
  );
}
