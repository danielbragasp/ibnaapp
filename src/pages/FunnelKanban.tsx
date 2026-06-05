import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { DndContext, DragEndEvent, PointerSensor, closestCorners, useSensor, useSensors } from "@dnd-kit/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Kanban, Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ContactDetailPanel } from "@/components/kanban/ContactDetailPanel";
import { KanbanColumn } from "@/components/kanban/KanbanColumn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PhoneInput, isValidBrazilianPhone } from "@/components/ui/phone-input";

type QuickContactForm = {
  name: string;
  phone: string;
  email: string;
};

const emptyQuickContactForm: QuickContactForm = {
  name: "",
  phone: "",
  email: "",
};

export default function FunnelKanban() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [quickContactOpen, setQuickContactOpen] = useState(false);
  const [quickContactForm, setQuickContactForm] = useState<QuickContactForm>(emptyQuickContactForm);

  const { data: funnel, isLoading: loadingFunnel } = useQuery({
    queryKey: ["funnel", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from("funnels").select("id, name, description").eq("id", id!).single();
      if (error) throw error;
      return data;
    },
  });

  const { data: columns } = useQuery({
    queryKey: ["funnel-columns", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from("funnel_columns").select("id, name, position").eq("funnel_id", id!).order("position");
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: contactFunnels } = useQuery({
    queryKey: ["contact-funnels", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_funnel")
        .select("id, contact_id, column_id, contacts(id, name, phone, score, last_contact_at, classification, status)")
        .eq("funnel_id", id!);
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });

  const contactIds = useMemo(() => (contactFunnels ?? []).map((item) => item.contact_id), [contactFunnels]);

  const { data: contactTags } = useQuery({
    queryKey: ["contact-tags-bulk", id, contactIds],
    enabled: contactIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_tags")
        .select("contact_id, tag_id, tags(name, color)")
        .in("contact_id", contactIds);
      if (error) throw error;

      return (data ?? []).reduce<Record<string, Array<{ tag_id: string; tags: { name: string; color: string | null } | null }>>>((acc, row: any) => {
        acc[row.contact_id] = acc[row.contact_id] ?? [];
        acc[row.contact_id].push({ tag_id: row.tag_id, tags: row.tags });
        return acc;
      }, {});
    },
  });

  const moveContact = useMutation({
    mutationFn: async ({ contactFunnelId, toColumnId }: { contactFunnelId: string; toColumnId: string }) => {
      const { error } = await supabase.from("contact_funnel").update({ column_id: toColumnId }).eq("id", contactFunnelId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contact-funnels", id] });
      toast.success("Contato movido.");
    },
    onError: (error: any) => toast.error(error?.message || "Erro ao mover contato"),
  });

  const createQuickContact = useMutation({
    mutationFn: async () => {
      if (!columns?.[0]) throw new Error("Crie uma etapa antes de adicionar contatos.");
      if (!isValidBrazilianPhone(quickContactForm.phone)) throw new Error("Telefone invalido. Use +55 DDD + 9 digitos.");

      const { data: contact, error: contactError } = await supabase
        .from("contacts")
        .insert({
          name: quickContactForm.name,
          phone: quickContactForm.phone,
          email: quickContactForm.email || null,
        })
        .select("id")
        .single();

      if (contactError) throw contactError;

      const { error: funnelError } = await supabase.from("contact_funnel").insert({
        contact_id: contact.id,
        funnel_id: id!,
        column_id: columns[0].id,
      });

      if (funnelError) throw funnelError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contact-funnels", id] });
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      setQuickContactForm(emptyQuickContactForm);
      setQuickContactOpen(false);
      toast.success("Contato adicionado ao funil.");
    },
    onError: (error: any) => toast.error(error?.message || "Erro ao criar contato"),
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const activeId = String(event.active.id);
    const overId = event.over?.id ? String(event.over.id) : null;
    if (!overId) return;

    const contactFunnel = (contactFunnels ?? []).find((item) => item.id === activeId);
    const targetColumn = (columns ?? []).find((column) => column.id === overId);
    if (!contactFunnel || !targetColumn || contactFunnel.column_id === targetColumn.id) return;

    moveContact.mutate({ contactFunnelId: contactFunnel.id, toColumnId: targetColumn.id });
  };

  if (loadingFunnel) {
    return <p className="p-6 text-muted-foreground">Carregando funil...</p>;
  }

  if (!funnel) {
    return <p className="p-6 text-muted-foreground">Funil nao encontrado.</p>;
  }

  return (
    <div className="space-y-5">
      <Card className="border-border/70">
        <CardContent className="flex flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <Badge variant="outline" className="w-fit">
              Kanban V1
            </Badge>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">{funnel.name}</h1>
              {funnel.description ? <p className="mt-1 text-sm text-muted-foreground">{funnel.description}</p> : null}
            </div>
          </div>
          <Button onClick={() => setQuickContactOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Novo contato
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-3">
        <Card className="border-border/70">
          <CardContent className="flex items-start justify-between px-4 py-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Etapas</p>
              <p className="text-3xl font-bold tracking-tight text-foreground">{columns?.length ?? 0}</p>
            </div>
            <Kanban className="h-5 w-5 text-primary" />
          </CardContent>
        </Card>
        <Card className="border-border/70 md:col-span-2">
          <CardContent className="flex items-start justify-between px-4 py-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Contatos no funil</p>
              <p className="text-3xl font-bold tracking-tight text-foreground">{contactFunnels?.length ?? 0}</p>
            </div>
            <Users className="h-5 w-5 text-primary" />
          </CardContent>
        </Card>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {(columns ?? []).map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              contactFunnels={(contactFunnels ?? []).filter((item) => item.column_id === column.id)}
              contactTags={contactTags}
              onContactClick={setSelectedContactId}
            />
          ))}
        </div>
      </DndContext>

      <ContactDetailPanel
        contactId={selectedContactId}
        funnelId={id}
        open={!!selectedContactId}
        onOpenChange={(open) => !open && setSelectedContactId(null)}
      />

      <Dialog open={quickContactOpen} onOpenChange={setQuickContactOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo contato no funil</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={quickContactForm.name} onChange={(event) => setQuickContactForm((current) => ({ ...current, name: event.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Telefone</Label>
              <PhoneInput value={quickContactForm.phone} onChange={(value) => setQuickContactForm((current) => ({ ...current, phone: value }))} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={quickContactForm.email} onChange={(event) => setQuickContactForm((current) => ({ ...current, email: event.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => createQuickContact.mutate()}
              disabled={!quickContactForm.name.trim() || !quickContactForm.phone.trim() || createQuickContact.isPending}
            >
              {createQuickContact.isPending ? "Criando..." : "Criar contato"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
