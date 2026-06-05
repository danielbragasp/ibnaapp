import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link, useSearchParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { HeatIndicator } from "@/components/kanban/HeatIndicator";
import { useEffect, useMemo, useState } from "react";
import { Search, Trash2, Filter, Edit2, Plus, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { PhoneInput, isValidBrazilianPhone } from "@/components/ui/phone-input";
import { useAccessControl } from "@/hooks/use-access-control";
import { buildWhatsAppUrl, openWhatsAppTarget } from "@/lib/whatsapp";

const PAGE_SIZE_OPTIONS = ["10", "25", "50", "100", "250", "500"] as const;
const SORT_OPTIONS = [
  { value: "created_at_desc", label: "Data de inclusao (mais recente)" },
  { value: "created_at_asc", label: "Data de inclusao (mais antiga)" },
  { value: "name_asc", label: "Nome (A-Z)" },
  { value: "name_desc", label: "Nome (Z-A)" },
] as const;

export default function Contacts() {
  const { canAccessArea, canViewContactField } = useAccessControl();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filterCity, setFilterCity] = useState("all");
  const [filterNeighborhood, setFilterNeighborhood] = useState("all");
  const [filterFunnel, setFilterFunnel] = useState("all");
  const [filterClassification, setFilterClassification] = useState("all");
  const [sortBy, setSortBy] = useState<(typeof SORT_OPTIONS)[number]["value"]>("created_at_desc");
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>("10");
  const [deleteContactId, setDeleteContactId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newContact, setNewContact] = useState({
    name: "",
    phone: "",
    email: "",
    birthday: "",
  });

  const { data: contacts, isLoading } = useQuery({
    queryKey: ["contacts"],
    queryFn: async () => {
      const { data } = await supabase.from("contacts").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const { data: funnels } = useQuery({
    queryKey: ["funnels"],
    queryFn: async () => {
      const { data } = await supabase.from("funnels").select("id, name");
      return data ?? [];
    },
  });

  const { data: contactFunnels } = useQuery({
    queryKey: ["all-contact-funnels"],
    queryFn: async () => {
      const { data } = await supabase.from("contact_funnel").select("contact_id, funnel_id");
      return data ?? [];
    },
  });

  useEffect(() => {
    setCreateOpen(searchParams.get("new") === "1");
  }, [searchParams]);

  const filterOptions = useMemo(() => {
    if (!contacts) return { cities: [], neighborhoods: [], classifications: [] };
    return {
      cities: [...new Set(contacts.map((c) => c.city).filter(Boolean))].sort() as string[],
      neighborhoods: [...new Set(contacts.map((c) => c.neighborhood).filter(Boolean))].sort() as string[],
      classifications: [...new Set(contacts.map((c) => (c as any).classification).filter(Boolean))].sort() as string[],
    };
  }, [contacts]);

  const filtered = useMemo(() => {
    if (!contacts) return [];
    const q = search.toLowerCase();
    const funnelContactIds = filterFunnel !== "all"
      ? new Set(contactFunnels?.filter((cf) => cf.funnel_id === filterFunnel).map((cf) => cf.contact_id))
      : null;

    return contacts.filter((c) => {
      if (q && !(c.name.toLowerCase().includes(q) || c.phone.includes(q) || (c.email && c.email.toLowerCase().includes(q)))) return false;
      if (filterCity !== "all" && c.city !== filterCity) return false;
      if (filterNeighborhood !== "all" && c.neighborhood !== filterNeighborhood) return false;
      if (funnelContactIds && !funnelContactIds.has(c.id)) return false;
      if (filterClassification !== "all" && (c as any).classification !== filterClassification) return false;
      return true;
    });
  }, [contacts, search, filterCity, filterNeighborhood, filterFunnel, filterClassification, contactFunnels]);

  const funnelsByContactId = useMemo(() => {
    const funnelNameMap = new Map((funnels ?? []).map((funnel) => [funnel.id, funnel.name]));
    const grouped = new Map<string, string[]>();

    for (const item of contactFunnels ?? []) {
      const funnelName = funnelNameMap.get(item.funnel_id);
      if (!funnelName) continue;

      const current = grouped.get(item.contact_id) ?? [];
      if (!current.includes(funnelName)) current.push(funnelName);
      grouped.set(item.contact_id, current);
    }

    return grouped;
  }, [contactFunnels, funnels]);

  const sortedContacts = useMemo(() => {
    const items = [...filtered];

    items.sort((left, right) => {
      if (sortBy === "name_asc") return left.name.localeCompare(right.name, "pt-BR");
      if (sortBy === "name_desc") return right.name.localeCompare(left.name, "pt-BR");

      const leftTime = new Date(left.created_at ?? 0).getTime();
      const rightTime = new Date(right.created_at ?? 0).getTime();

      if (sortBy === "created_at_asc") return leftTime - rightTime;
      return rightTime - leftTime;
    });

    return items;
  }, [filtered, sortBy]);

  const visibleContacts = useMemo(() => {
    const limit = Number(pageSize);
    return sortedContacts.slice(0, limit);
  }, [pageSize, sortedContacts]);

  const deleteContact = useMutation({
    mutationFn: async (contactId: string) => {
      await supabase.from("contact_tags").delete().eq("contact_id", contactId);
      await supabase.from("contact_funnel").delete().eq("contact_id", contactId);
      await supabase.from("contact_movements").delete().eq("contact_id", contactId);
      await supabase.from("interactions").delete().eq("contact_id", contactId);
      const { error } = await supabase.from("contacts").delete().eq("id", contactId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      queryClient.invalidateQueries({ queryKey: ["all-contact-funnels"] });
      setDeleteContactId(null);
      toast.success("Contato excluido com sucesso!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Erro ao excluir contato");
    },
  });

  const createContact = useMutation({
    mutationFn: async () => {
      if (!newContact.name.trim()) throw new Error("Informe o nome do contato.");
      if (!isValidBrazilianPhone(newContact.phone)) throw new Error("Telefone invalido.");

      const { error } = await supabase.from("contacts").insert({
        name: newContact.name.trim(),
        phone: newContact.phone,
        email: newContact.email.trim() || null,
        birthday: newContact.birthday || null,
        first_contact_date: new Date().toISOString().split("T")[0],
        last_contact_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      setCreateOpen(false);
      setNewContact({
        name: "",
        phone: "",
        email: "",
        birthday: "",
      });
      if (searchParams.get("new") === "1") {
        setSearchParams({});
      }
      toast.success("Contato criado com sucesso!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Erro ao criar contato");
    },
  });

  const hasActiveFilters =
    filterCity !== "all" ||
    filterNeighborhood !== "all" ||
    filterFunnel !== "all" ||
    filterClassification !== "all";

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Contatos</h1>
          <p className="mt-1 text-muted-foreground">{contacts?.length ?? 0} contatos cadastrados</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Novo contato
          </Button>
          <Badge variant="outline">{visibleContacts.length} visiveis</Badge>
          <Badge variant="secondary">{hasActiveFilters ? "Filtros ativos" : "Base completa"}</Badge>
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="border-b border-border/70 bg-[linear-gradient(135deg,hsl(var(--primary))/0.08,hsl(var(--brand-green))/0.05)] px-6 py-4">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Filter className="h-4 w-4 text-[hsl(var(--primary))]" />
              Inteligencia de busca e segmentacao
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Filtre rapidamente por localizacao, jornada e classificacao.
            </p>
          </div>
          <div className="space-y-4 px-6 py-5">
            <div className="relative max-w-xl">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome, telefone ou email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-12 rounded-full pl-10"
              />
            </div>

            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <Select value={filterCity} onValueChange={setFilterCity}>
                <SelectTrigger>
                  <SelectValue placeholder="Cidade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as cidades</SelectItem>
                  {filterOptions.cities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={filterNeighborhood} onValueChange={setFilterNeighborhood}>
                <SelectTrigger>
                  <SelectValue placeholder="Bairro" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os bairros</SelectItem>
                  {filterOptions.neighborhoods.map((n) => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={filterFunnel} onValueChange={setFilterFunnel}>
                <SelectTrigger>
                  <SelectValue placeholder="Funil" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os funis</SelectItem>
                  {funnels?.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={filterClassification} onValueChange={setFilterClassification}>
                <SelectTrigger>
                  <SelectValue placeholder="Classificacao" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas classificacoes</SelectItem>
                  {filterOptions.classifications.map((cl) => <SelectItem key={cl} value={cl}>{cl}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                className="w-fit"
                onClick={() => {
                  setFilterCity("all");
                  setFilterNeighborhood("all");
                  setFilterFunnel("all");
                  setFilterClassification("all");
                }}
              >
                Limpar filtros
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <p className="text-muted-foreground">Carregando...</p>
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="flex flex-col gap-3 border-b border-border/70 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Base consolidada</p>
                <p className="text-sm text-muted-foreground">Leitura rapida do relacionamento ativo.</p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end lg:justify-end">
                <div className="min-w-0 space-y-2 md:min-w-[240px]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Ordenacao</p>
                  <Select value={sortBy} onValueChange={(value) => setSortBy(value as (typeof SORT_OPTIONS)[number]["value"])}>
                    <SelectTrigger>
                      <SelectValue placeholder="Ordenar por" />
                    </SelectTrigger>
                    <SelectContent>
                      {SORT_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="min-w-0 space-y-2 md:min-w-[220px]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Exibicao</p>
                  <Select value={pageSize} onValueChange={(value) => setPageSize(value as (typeof PAGE_SIZE_OPTIONS)[number])}>
                    <SelectTrigger>
                      <SelectValue placeholder="Quantidade" />
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_SIZE_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>{option} nomes por vez</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center pt-0 sm:pt-7">
                  <Badge variant="outline">{visibleContacts.length} de {filtered.length} resultados</Badge>
                </div>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  {canViewContactField("name") && <TableHead>Nome</TableHead>}
                  {canViewContactField("phone") && <TableHead>Telefone</TableHead>}
                  <TableHead>Funil</TableHead>
                  {canViewContactField("score") && <TableHead>Score</TableHead>}
                  {canViewContactField("status") && <TableHead>Status</TableHead>}
                  <TableHead className="w-[120px] text-right">Acoes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleContacts.map((c) => {
                  const contactFunnelsLabel = funnelsByContactId.get(c.id)?.join(", ") ?? "-";
                  const whatsappUrl = buildWhatsAppUrl(c.phone);

                  return (
                    <TableRow key={c.id}>
                      {canViewContactField("name") && (
                        <TableCell>
                          <Link to={`/crm/contatos/${c.id}`} className="font-medium text-foreground hover:underline">
                            {c.name}
                          </Link>
                        </TableCell>
                      )}
                      {canViewContactField("phone") && <TableCell className="text-muted-foreground">{c.phone}</TableCell>}
                      <TableCell className="text-muted-foreground">{contactFunnelsLabel}</TableCell>
                      {canViewContactField("score") && (
                        <TableCell>
                          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">{c.score}</span>
                        </TableCell>
                      )}
                      {canViewContactField("status") && (
                        <TableCell>
                          <HeatIndicator lastContactAt={c.last_contact_at} showLabel />
                        </TableCell>
                      )}
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          {whatsappUrl && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                              aria-label={`Abrir WhatsApp de ${c.name}`}
                              onClick={() => openWhatsAppTarget(whatsappUrl)}
                            >
                              <MessageCircle className="h-4 w-4" />
                            </Button>
                          )}
                          <Button asChild variant="ghost" size="icon" className="hover:bg-primary/10 hover:text-primary">
                            <Link to={`/crm/contatos/${c.id}`}>
                              <Edit2 className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteContactId(c.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <AlertDialog open={!!deleteContactId} onOpenChange={(open) => !open && setDeleteContactId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir contato?</AlertDialogTitle>
            <AlertDialogDescription>
              O contato sera excluido permanentemente, incluindo suas associacoes com funis, interacoes e movimentacoes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteContactId && deleteContact.mutate(deleteContactId)}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={createOpen}
        onOpenChange={(nextOpen) => {
          setCreateOpen(nextOpen);
          if (!nextOpen && searchParams.get("new") === "1") {
            setSearchParams({});
          }
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Novo contato</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="new-contact-name">Nome</Label>
              <Input
                id="new-contact-name"
                value={newContact.name}
                onChange={(event) => setNewContact((current) => ({ ...current, name: event.target.value }))}
                placeholder="Nome do contato"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-contact-phone">Telefone</Label>
              <PhoneInput
                id="new-contact-phone"
                value={newContact.phone}
                onChange={(value) => setNewContact((current) => ({ ...current, phone: value }))}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="new-contact-email">Email</Label>
                <Input
                  id="new-contact-email"
                  type="email"
                  value={newContact.email}
                  onChange={(event) => setNewContact((current) => ({ ...current, email: event.target.value }))}
                  placeholder="email@dominio.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-contact-birthday">Aniversario</Label>
                <Input
                  id="new-contact-birthday"
                  type="date"
                  value={newContact.birthday}
                  onChange={(event) => setNewContact((current) => ({ ...current, birthday: event.target.value }))}
                />
              </div>
            </div>

          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={() => createContact.mutate()} disabled={createContact.isPending}>
              {createContact.isPending ? "Salvando..." : "Criar contato"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
