import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Kanban, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const DEFAULT_COLUMNS = ["Novo", "Em atendimento", "Ganho", "Perdido"];

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function Funnels() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [columnsText, setColumnsText] = useState(DEFAULT_COLUMNS.join("\n"));

  const { data: funnels, isLoading } = useQuery({
    queryKey: ["funnels"],
    queryFn: async () => {
      const { data, error } = await supabase.from("funnels").select("id, name, description, created_at").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: counts } = useQuery({
    queryKey: ["contact-funnel-counts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("contact_funnel").select("funnel_id");
      if (error) throw error;
      return (data ?? []).reduce<Record<string, number>>((acc, row) => {
        acc[row.funnel_id] = (acc[row.funnel_id] ?? 0) + 1;
        return acc;
      }, {});
    },
  });

  const createFunnel = useMutation({
    mutationFn: async () => {
      if (!name.trim()) throw new Error("Informe o nome do funil.");
      const columns = columnsText
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);
      if (columns.length === 0) throw new Error("Informe ao menos uma etapa.");

      const { data: funnel, error: funnelError } = await supabase
        .from("funnels")
        .insert({
          name: name.trim(),
          description: description.trim() || null,
          slug: slugify(name.trim()),
        } as any)
        .select("id")
        .single();

      if (funnelError) throw funnelError;

      const { error: columnsError } = await supabase.from("funnel_columns").insert(
        columns.map((columnName, index) => ({
          funnel_id: funnel.id,
          name: columnName,
          position: index,
        })),
      );

      if (columnsError) throw columnsError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["funnels"] });
      setOpen(false);
      setName("");
      setDescription("");
      setColumnsText(DEFAULT_COLUMNS.join("\n"));
      toast.success("Funil criado.");
    },
    onError: (error: Error) => toast.error(error.message || "Erro ao criar funil"),
  });

  const deleteFunnel = useMutation({
    mutationFn: async (funnelId: string) => {
      await supabase.from("contact_funnel").delete().eq("funnel_id", funnelId);
      await supabase.from("contact_movements").delete().eq("funnel_id", funnelId);
      await supabase.from("funnel_columns").delete().eq("funnel_id", funnelId);
      const { error } = await supabase.from("funnels").delete().eq("id", funnelId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["funnels"] });
      queryClient.invalidateQueries({ queryKey: ["contact-funnel-counts"] });
      toast.success("Funil excluido.");
    },
    onError: (error: Error) => toast.error(error.message || "Erro ao excluir funil"),
  });

  return (
    <div className="space-y-5 p-4 md:p-6">
      <Card className="border-border/70">
        <CardContent className="flex flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <Badge variant="outline" className="w-fit">
              Funis V1
            </Badge>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Funis</h1>
              <p className="mt-1 text-sm text-muted-foreground">Estruturas de Kanban para acompanhar contatos.</p>
            </div>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Novo funil
          </Button>
        </CardContent>
      </Card>

      {isLoading ? (
        <p className="text-muted-foreground">Carregando funis...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(funnels ?? []).map((funnel) => (
            <Card key={funnel.id} className="border-border/70">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between gap-3 text-base">
                  <span className="truncate">{funnel.name}</span>
                  <Kanban className="h-4 w-4 shrink-0 text-primary" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="min-h-10 text-sm text-muted-foreground">{funnel.description || "Sem descricao."}</p>
                <Badge variant="secondary">{counts?.[funnel.id] ?? 0} contatos</Badge>
                <div className="flex gap-2">
                  <Button asChild className="flex-1">
                    <Link to={`/crm/funis/${funnel.id}`}>Abrir Kanban</Link>
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => deleteFunnel.mutate(funnel.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo funil</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Descricao</Label>
              <Input value={description} onChange={(event) => setDescription(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Etapas</Label>
              <Textarea value={columnsText} onChange={(event) => setColumnsText(event.target.value)} rows={5} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => createFunnel.mutate()} disabled={!name.trim() || createFunnel.isPending}>
              {createFunnel.isPending ? "Criando..." : "Criar funil"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
