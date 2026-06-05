import { Outlet, useLocation } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { MobileLayout } from "@/components/layout/MobileLayout";

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Dashboard", subtitle: "Visao geral da operacao V1" },
  "/dashboard": { title: "Dashboard", subtitle: "Visao geral da operacao V1" },
  "/crm/funis": { title: "Funis", subtitle: "Acompanhe a jornada dos contatos" },
  "/crm/contatos": { title: "Contatos", subtitle: "Base de relacionamento" },
  "/tags": { title: "Tags", subtitle: "Classificacao de contatos" },
  "/configuracoes": { title: "Configuracoes", subtitle: "Usuarios e permissoes basicas" },
};

export function AppLayout() {
  const location = useLocation();
  const match = Object.entries(pageTitles).find(([path]) =>
    path === "/" ? location.pathname === path : location.pathname === path || location.pathname.startsWith(`${path}/`),
  );
  const pageMeta = match?.[1] ?? { title: "CRM", subtitle: "Base limpa V1" };

  return (
    <>
      <div className="md:hidden">
        <MobileLayout />
      </div>

      <div className="hidden min-h-screen bg-app-shell p-3 md:block md:p-5">
        <div className="relative flex h-[calc(100vh-2.5rem)] overflow-hidden rounded-[28px] border border-panel-glass bg-app-panel shadow-shell">
          <AppSidebar collapsible />

          <main className="relative z-10 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <header className="border-b border-border/60 bg-panel-glass px-5 py-5 md:px-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">CRM V1</p>
                <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">{pageMeta.title}</h1>
                <p className="mt-1 text-sm text-muted-foreground">{pageMeta.subtitle}</p>
              </div>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3 md:px-5 md:py-5">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
