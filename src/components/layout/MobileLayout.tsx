import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MobileBottomBar } from "@/components/navigation/MobileBottomBar";

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": { title: "Dashboard", subtitle: "Visao geral" },
  "/crm/contatos": { title: "Contatos", subtitle: "Relacionamento" },
  "/crm/funis": { title: "Funis", subtitle: "Jornadas" },
  "/tags": { title: "Tags", subtitle: "Classificacao" },
  "/configuracoes": { title: "Configuracoes", subtitle: "Admin" },
};

export function MobileLayout() {
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const match = Object.entries(pageTitles).find(([path]) => location.pathname === path || location.pathname.startsWith(`${path}/`));
  const pageMeta = match?.[1] ?? { title: "CRM", subtitle: "" };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-panel-glass px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-10 w-10 rounded-full">
                <Menu className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[320px] p-0">
              <SheetHeader className="border-b border-border/70 px-5 py-4">
                <SheetTitle className="text-base">Menu</SheetTitle>
              </SheetHeader>
              <div className="h-[calc(100vh-72px)] overflow-y-auto">
                <AppSidebar onNavigate={() => setDrawerOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>

          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-semibold text-foreground">{pageMeta.title}</p>
            {pageMeta.subtitle ? <p className="truncate text-xs text-muted-foreground">{pageMeta.subtitle}</p> : null}
          </div>
        </div>
      </header>

      <main className="px-1.5 py-1.5">
        <Outlet />
      </main>

      <MobileBottomBar />
    </div>
  );
}
