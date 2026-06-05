import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-app-shell p-6">
      <div className="mx-auto flex min-h-[80vh] max-w-3xl items-center justify-center">
        <div className="rounded-[32px] border border-border/70 bg-panel-glass px-10 py-12 text-center shadow-shell">
          <h1 className="mb-4 text-5xl font-bold text-foreground">404</h1>
          <p className="mb-4 text-xl text-muted-foreground">Página não encontrada</p>
          <a href="/" className="text-primary underline hover:text-primary/90">
            Voltar para o início
          </a>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
