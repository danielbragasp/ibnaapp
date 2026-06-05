import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAccessControl } from "@/hooks/use-access-control";
import type { AppAreaKey } from "@/lib/access-control";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Funnels from "@/pages/Funnels";
import FunnelKanban from "@/pages/FunnelKanban";
import Contacts from "@/pages/Contacts";
import ContactDetail from "@/pages/ContactDetail";
import Tags from "@/pages/Tags";
import SettingsPage from "@/pages/SettingsPage";
import PublicRegistration from "@/pages/PublicRegistration";
import NotFound from "@/pages/NotFound";
import { isSupabaseConfigured } from "@/integrations/supabase/client";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center text-muted-foreground">Carregando...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AreaRoute({ area, children }: { area: AppAreaKey; children: React.ReactNode }) {
  const { canAccessArea } = useAccessControl();

  if (!canAccessArea(area)) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center p-6">
        <div className="max-w-lg rounded-2xl border border-border/70 bg-background/80 p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-foreground">Acesso indisponivel</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Este usuario nao possui permissao para acessar esta area do sistema.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

const AppRoutes = () => {
  const { user, loading } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user && !loading ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/cadastro/:slug" element={<PublicRegistration />} />

      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<AreaRoute area="dashboard"><Dashboard /></AreaRoute>} />
        <Route path="/crm/funis" element={<AreaRoute area="funnels"><Funnels /></AreaRoute>} />
        <Route path="/crm/funis/:id" element={<AreaRoute area="funnels"><FunnelKanban /></AreaRoute>} />
        <Route path="/crm/contatos" element={<AreaRoute area="contacts"><Contacts /></AreaRoute>} />
        <Route path="/crm/contatos/:id" element={<AreaRoute area="contacts"><ContactDetail /></AreaRoute>} />
        <Route path="/tags" element={<AreaRoute area="tags"><Tags /></AreaRoute>} />
        <Route path="/configuracoes" element={<AreaRoute area="settings"><SettingsPage /></AreaRoute>} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="clean-crm-theme">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          {isSupabaseConfigured ? (
            <AuthProvider>
              <AppRoutes />
            </AuthProvider>
          ) : (
            <div className="flex min-h-screen items-center justify-center bg-app-shell px-4">
              <div className="w-full max-w-xl rounded-2xl border border-border/70 bg-background/95 p-6 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Configuracao pendente</p>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">Supabase nao configurado</h1>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Crie um arquivo .env na raiz do projeto com VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY para abrir o app.
                </p>
                <pre className="mt-4 overflow-x-auto rounded-xl border border-border/70 bg-muted p-4 text-xs text-muted-foreground">
{`VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...`}
                </pre>
              </div>
            </div>
          )}
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
