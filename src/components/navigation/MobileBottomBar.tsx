import { useLocation, useNavigate } from "react-router-dom";
import { Kanban, LayoutDashboard, Settings, Tags, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAccessControl } from "@/hooks/use-access-control";
import type { AppAreaKey } from "@/lib/access-control";

type NavItem = {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  area: AppAreaKey;
  match?: (pathname: string) => boolean;
};

const items: NavItem[] = [
  { label: "Painel", to: "/dashboard", icon: LayoutDashboard, area: "dashboard" },
  {
    label: "Contatos",
    to: "/crm/contatos",
    icon: Users,
    area: "contacts",
    match: (pathname) => pathname.startsWith("/crm/contatos") || pathname.startsWith("/contacts"),
  },
  {
    label: "Funis",
    to: "/crm/funis",
    icon: Kanban,
    area: "funnels",
    match: (pathname) => pathname.startsWith("/crm/funis"),
  },
  {
    label: "Tags",
    to: "/tags",
    icon: Tags,
    area: "tags",
    match: (pathname) => pathname.startsWith("/tags"),
  },
  {
    label: "Config",
    to: "/configuracoes",
    icon: Settings,
    area: "settings",
    match: (pathname) => pathname.startsWith("/configuracoes"),
  },
];

export function MobileBottomBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { canAccessArea } = useAccessControl();
  const visibleItems = items.filter((item) => canAccessArea(item.area));

  if (visibleItems.length === 0) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/60 bg-background/92 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className={cn("mx-auto grid max-w-xl grid-cols-5 px-2 py-2", visibleItems.length < 5 && "grid-cols-4")}>
        {visibleItems.slice(0, 5).map((item) => {
          const active = item.match ? item.match(location.pathname) : location.pathname === item.to;
          return (
            <button
              key={item.label}
              type="button"
              className={cn(
                "flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-xs font-medium text-muted-foreground transition-colors",
                active && "bg-primary/10 text-primary",
              )}
              onClick={() => navigate(item.to)}
            >
              <item.icon className="h-5 w-5" />
              <span className="leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
