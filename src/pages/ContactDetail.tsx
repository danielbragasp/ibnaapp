import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Mail, MessageSquare, Phone, Save, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useAccessControl } from "@/hooks/use-access-control";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PhoneInput, isValidBrazilianPhone } from "@/components/ui/phone-input";

const INTERACTION_TYPES = [
  { value: "ligacao", label: "Ligacao" },
  { value: "visita", label: "Visita" },
  { value: "reuniao", label: "Reuniao" },
  { value: "mensagem", label: "Mensagem" },
];

export default function ContactDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { canViewContactField } = useAccessControl();
  const queryClient = useQueryClient();
  const [editData, setEditData] = useState<Record<string, any>>({});
  const [interactionType, setInteractionType] = useState("mensagem");
  const [interactionDesc, setInteractionDesc] = useState("");
  const [selectedTagId, setSelectedTagId] = useState("");

  const { data: contact, isLoading } = useQuery({
    queryKey: ["contact", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from("contacts").select("*").eq("id", id!).single();
      if (error) throw error;
      return data as any;
    },
  });

  const { data: interactions } = useQuery({
    queryKey: ["interactions", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from("interactions").select("*").eq("contact_id", id!).order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: contactTags } = useQuery({
    queryKey: ["contact-tags", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from("contact_tags").select("id, tag_id, tags(name, color)").eq("contact_id", id!);
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });

  const { data: allTags } = useQuery({
    queryKey: ["tags"],
    queryFn: async () => {
      const { data, error } = await supabase.from("tags").select("*").order("name");
      if (error) throw error;
      return data ?? [];
    },
  });

  useEffect(() => {
    if (!contact) return;
    setEditData({
      name: contact.name || "",
      phone: contact.phone || "",
      email: contact.email || "",
      city: contact.city || "",
      state: contact.state || "",
      notes: contact.notes || "",
      classification: contact.classification || "",
      status: contact.status || "",
    });
  }, [contact]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["contact", id] });
    queryClient.invalidateQueries({ queryKey: ["interactions", id] });
    queryClient.invalidateQueries({ queryKey: ["contact-tags", id] });
    queryClient.invalidateQueries({ queryKey: ["contact-tags-bulk"] });
    queryClient.invalidateQueries({ queryKey: ["contacts"] });
  };

  const updateContact = useMutation({
    mutationFn: async () => {
      if (editData.phone && !isValidBrazilianPhone(editData.phone)) {
        throw new Error("Telefone invalido. Use o formato +55 DDD + numero.");
      }

      const { error } = await supabase
        .from("contacts")
        .update({
          name: editData.name,
          phone: editData.phone,
          email: editData.email || null,
          city: editData.city || null,
          state: editData.state || null,
          notes: editData.notes || null,
          classification: editData.classification || null,
          status: editData.status || null,
        } as any)
        .eq("id", id!);

      if (error) throw error;
    },
    onSuccess: () => {
      invalidateAll();
      toast.success("Contato atualizado.");
    },
    onError: (error: any) => toast.error(error?.message || "Erro ao atualizar contato"),
  });

  const addInteraction = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("interactions").insert({
        contact_id: id!,
        type: interactionType as any,
        description: interactionDesc || null,
        created_by: user?.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      invalidateAll();
      setInteractionDesc("");
      toast.success("Interacao registrada.");
    },
    onError: (error: any) => toast.error(error?.message || "Erro ao registrar interacao"),
  });

  const addTag = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("contact_tags").insert({ contact_id: id!, tag_id: selectedTagId });
      if (error) throw error;
    },
    onSuccess: () => {
      invalidateAll();
      setSelectedTagId("");
      toast.success("Tag adicionada.");
    },
    onError: (error: any) => toast.error(error?.message || "Erro ao adicionar tag"),
  });

  const removeTag = useMutation({
    mutationFn: async (tagRowId: string) => {
      const { error } = await supabase.from("contact_tags").delete().eq("id", tagRowId);
      if (error) throw error;
    },
    onSuccess: invalidateAll,
  });

  if (isLoading) {
    return <p className="p-6 text-muted-foreground">Carregando contato...</p>;
  }

  if (!contact) {
    return <p className="p-6 text-muted-foreground">Contato nao encontrado.</p>;
  }

  return (
    <div className="space-y-5 p-4 md:p-6">
      <Button asChild variant="ghost" className="px-0">
        <Link to="/crm/contatos">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para contatos
        </Link>
      </Button>

      <Card className="border-border/70">
        <CardContent className="flex flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <Badge variant="outline" className="w-fit">
              Contato
            </Badge>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{contact.name}</h1>
          </div>
          <Button onClick={() => updateContact.mutate()} disabled={updateContact.isPending}>
            <Save className="mr-2 h-4 w-4" />
            {updateContact.isPending ? "Salvando..." : "Salvar"}
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="border-border/70">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Dados cadastrais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {canViewContactField("name") ? (
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input value={editData.name || ""} onChange={(event) => setEditData((current) => ({ ...current, name: event.target.value }))} />
              </div>
            ) : null}
            {canViewContactField("phone") ? (
              <div className="space-y-2">
                <Label>Telefone</Label>
                <PhoneInput value={editData.phone || ""} onChange={(value) => setEditData((current) => ({ ...current, phone: value }))} />
              </div>
            ) : null}
            {canViewContactField("email") ? (
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={editData.email || ""} onChange={(event) => setEditData((current) => ({ ...current, email: event.target.value }))} />
              </div>
            ) : null}
            <div className="grid gap-4 md:grid-cols-2">
              {canViewContactField("city") ? (
                <div className="space-y-2">
                  <Label>Cidade</Label>
                  <Input value={editData.city || ""} onChange={(event) => setEditData((current) => ({ ...current, city: event.target.value }))} />
                </div>
              ) : null}
              {canViewContactField("state") ? (
                <div className="space-y-2">
                  <Label>Estado</Label>
                  <Input value={editData.state || ""} onChange={(event) => setEditData((current) => ({ ...current, state: event.target.value }))} />
                </div>
              ) : null}
            </div>
            {canViewContactField("notes") ? (
              <div className="space-y-2">
                <Label>Observacoes</Label>
                <Textarea value={editData.notes || ""} onChange={(event) => setEditData((current) => ({ ...current, notes: event.target.value }))} />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card className="border-border/70">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Tag className="h-4 w-4" />
                Tags
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(contactTags ?? []).map((row) => (
                  <Button key={row.id} variant="outline" size="sm" onClick={() => removeTag.mutate(row.id)}>
                    {row.tags?.name ?? "Tag"}
                    <X className="ml-2 h-3 w-3" />
                  </Button>
                ))}
              </div>
              <div className="flex gap-2">
                <Select value={selectedTagId} onValueChange={setSelectedTagId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecionar tag" />
                  </SelectTrigger>
                  <SelectContent>
                    {(allTags ?? []).map((tag: any) => (
                      <SelectItem key={tag.id} value={tag.id}>
                        {tag.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={() => addTag.mutate()} disabled={!selectedTagId || addTag.isPending}>
                  Adicionar
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/70">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageSquare className="h-4 w-4" />
                Interacoes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Select value={interactionType} onValueChange={setInteractionType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INTERACTION_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Textarea
                placeholder="Resumo da interacao"
                value={interactionDesc}
                onChange={(event) => setInteractionDesc(event.target.value)}
              />
              <Button onClick={() => addInteraction.mutate()} disabled={addInteraction.isPending}>
                Registrar interacao
              </Button>

              <div className="space-y-2 pt-2">
                {(interactions ?? []).map((interaction: any) => (
                  <div key={interaction.id} className="rounded-2xl border border-border/70 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      {interaction.type === "ligacao" ? <Phone className="h-4 w-4" /> : interaction.type === "mensagem" ? <Mail className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
                      {interaction.type}
                    </div>
                    {interaction.description ? <p className="mt-1 text-sm text-muted-foreground">{interaction.description}</p> : null}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
