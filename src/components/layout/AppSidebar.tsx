import { type ReactElement, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "next-themes";
import { Kanban, LayoutDashboard, LogOut, Moon, PanelLeftClose, PanelLeftOpen, Settings, Sun, Tags, Users } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { AppAreaKey } from "@/lib/access-control";
import { useAccessControl } from "@/hooks/use-access-control";

const SIDEBAR_COLLAPSED_STORAGE_KEY = "clean-crm-sidebar-collapsed";

type NavItem = {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
  area: AppAreaKey;
};

type AppSidebarProps = {
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  onNavigate?: () => void;
};

const navItems: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard, area: "dashboard" },
  { label: "Contatos", path: "/crm/contatos", icon: Users, area: "contacts" },
  { label: "Funis", path: "/crm/funis", icon: Kanban, area: "funnels" },
  { label: "Tags", path: "/tags", icon: Tags, area: "tags" },
  { label: "Configuracoes", path: "/configuracoes", icon: Settings, area: "settings" },
];

function isPathActive(currentPath: string, targetPath: string) {
  return currentPath === targetPath || currentPath.startsWith(`${targetPath}/`);
}

function SidebarTooltip({ label, enabled, children }: { label: string; enabled: boolean; children: ReactElement }) {
  if (!enabled) return children;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" align="center">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export function AppSidebar({ collapsible = false, defaultCollapsed = false, onNavigate }: AppSidebarProps) {
  const location = useLocation();
  const { signOut, user } = useAuth();
  const { canAccessArea } = useAccessControl();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!collapsible) return;

    const storedValue = window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY);
    setIsCollapsed(storedValue === null ? defaultCollapsed : storedValue === "true");
  }, [collapsible, defaultCollapsed]);

  useEffect(() => {
    if (!collapsible || !mounted) return;

    window.localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, String(isCollapsed));
  }, [collapsible, isCollapsed, mounted]);

  const visibleItems = useMemo(() => navItems.filter((item) => canAccessArea(item.area)), [canAccessArea]);
  const isDark = mounted && theme === "dark";
  const isCompact = collapsible && isCollapsed;

  return (
    <aside
      className={cn(
        "relative z-10 flex h-full shrink-0 flex-col border-r border-border/70 bg-panel-glass py-5 text-foreground transition-[width,padding] duration-300 ease-in-out",
        isCompact ? "w-[88px] px-3" : "w-[292px] px-4",
      )}
    >
      <div className={cn("mb-5 rounded-2xl border border-border/70 bg-card shadow-sm", isCompact ? "p-2" : "p-4")}>
        <div className={cn("flex items-center", isCompact ? "justify-center" : "gap-3")}>
          <div
            className={cn(
              "flex items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground",
              isCompact ? "h-12 w-12" : "h-14 w-14",
            )}
          >
            CRM
          </div>
          {!isCompact && (
            <div>
              <h1 className="text-base font-bold tracking-tight text-foreground">CRM</h1>
              <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Base limpa V1</p>
            </div>
          )}
        </div>
      </div>

      {collapsible && (
        <button
          type="button"
          onClick={() => setIsCollapsed((current) => !current)}
          aria-label={isCompact ? "Expandir sidebar" : "Recolher sidebar"}
          title={isCompact ? "Expandir sidebar" : "Recolher sidebar"}
          className={cn(
            "mb-4 flex h-10 items-center justify-center rounded-2xl border border-border/70 bg-background/72 text-muted-foreground transition-colors hover:text-primary",
            isCompact ? "w-full" : "ml-auto w-10",
          )}
        >
          {isCompact ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      )}

      <nav className={cn("flex-1 space-y-2 overflow-y-auto py-1", isCompact ? "px-0" : "px-1")}>
        {visibleItems.map((item) => {
          const isActive = isPathActive(location.pathname, item.path);

          return (
            <SidebarTooltip key={item.path} label={item.label} enabled={isCompact}>
              <Link
                to={item.path}
                onClick={onNavigate}
                title={isCompact ? item.label : undefined}
                className={cn(
                  "group flex items-center rounded-2xl text-sm font-medium transition-all duration-300",
                  isCompact ? "justify-center px-0 py-3" : "gap-3 px-4 py-3",
                  isActive ? "bg-primary/10 text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.10)]" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl border transition-all",
                    isActive
                      ? "border-primary/15 bg-primary/10 text-primary"
                      : "border-border/70 bg-transparent text-muted-foreground group-hover:border-border group-hover:text-foreground",
                  )}
                >
                  <item.icon className="h-4 w-4" />
                </span>
                {!isCompact && item.label}
              </Link>
            </SidebarTooltip>
          );
        })}
      </nav>

      <div className={cn("mt-4 border-t border-border/70 pt-4", isCompact && "space-y-3")}>
        <div className={cn("mb-3 rounded-2xl border border-border/70 bg-background/72 backdrop-blur-xl", isCompact ? "px-2 py-3" : "px-4 py-4")}>
          {isCompact ? (
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label="Alternar modo escuro"
              title={isDark ? "Modo escuro ligado" : "Modo escuro desligado"}
              className="flex h-10 w-full items-center justify-center rounded-2xl text-muted-foreground transition-colors hover:text-primary"
            >
              {isDark ? <Moon className="h-4 w-4 text-primary" /> : <Sun className="h-4 w-4 text-amber-500" />}
            </button>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">Modo escuro</p>
                <p className="text-xs text-muted-foreground">{isDark ? "Ligado" : "Desligado"}</p>
              </div>
              <div className="flex items-center gap-2">
                <Sun className={cn("h-4 w-4", isDark ? "text-muted-foreground" : "text-amber-500")} />
                <Switch checked={isDark} onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")} aria-label="Alternar modo escuro" />
                <Moon className={cn("h-4 w-4", isDark ? "text-primary" : "text-muted-foreground")} />
              </div>
            </div>
          )}
        </div>

        <div
          className={cn(
            "flex rounded-2xl border border-border/70 bg-background/72 text-sm backdrop-blur-xl",
            isCompact ? "flex-col items-center gap-2 px-2 py-3" : "items-center gap-3 px-4 py-3",
          )}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xs font-bold text-primary">
            {user?.email?.charAt(0).toUpperCase()}
          </div>
          {!isCompact && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{user?.email}</p>
              <p className="text-xs text-muted-foreground">Sessao ativa</p>
            </div>
          )}
          <button
            onClick={signOut}
            aria-label="Sair"
            title="Sair"
            className={cn("text-muted-foreground transition-colors hover:text-primary", isCompact && "flex h-9 w-9 items-center justify-center rounded-xl border border-border/70")}
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
