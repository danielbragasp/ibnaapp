import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Paperclip, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PhoneInput, isValidBrazilianPhone } from "@/components/ui/phone-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

type DeliveryType = "text" | "buttons";
type MediaType = "image" | "video" | "document";
const WHATSAPP_TEMPLATE_ASSET_BUCKET = "whatsapp-template-assets";

interface InteractiveButtonForm {
  key: string;
  id: string;
  title: string;
  displayText: string;
}

interface WhatsAppTemplateForm {
  id?: string;
  name: string;
  body_text: string;
  project_id: string | null;
  funnel_id: string | null;
  stage_id: string | null;
  is_default: boolean;
  active: boolean;
  delivery_type: DeliveryType;
  interactive_title: string;
  interactive_footer: string;
  buttons: InteractiveButtonForm[];
  send_official_contact: boolean;
  official_contact_name: string;
  official_contact_phone: string;
  official_contact_company: string;
  official_contact_email: string;
  official_contact_url: string;
  send_media_attachment: boolean;
  media_type: MediaType;
  media_url: string;
  media_mime_type: string;
  media_file_name: string;
}

const emptyButton = (): InteractiveButtonForm => ({
  key: crypto.randomUUID() as string,
  id: "",
  title: "",
  displayText: "",
});

const emptyForm: WhatsAppTemplateForm = {
  name: "",
  body_text: "",
  project_id: null,
  funnel_id: null,
  stage_id: null,
  is_default: false,
  active: true,
  delivery_type: "text",
  interactive_title: "",
  interactive_footer: "",
  buttons: [emptyButton()],
  send_official_contact: false,
  official_contact_name: "",
  official_contact_phone: "",
  official_contact_company: "",
  official_contact_email: "",
  official_contact_url: "",
  send_media_attachment: false,
  media_type: "document",
  media_url: "",
  media_mime_type: "",
  media_file_name: "",
};

function normalizeButtons(value: unknown): InteractiveButtonForm[] {
  if (!Array.isArray(value)) return [emptyButton()];

  const parsed = value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      return {
        key: crypto.randomUUID() as string,
        id: typeof record.id === "string" ? record.id : "",
        title: typeof record.title === "string" ? record.title : "",
        displayText: typeof record.displayText === "string" ? record.displayText : "",
      };
    })
    .filter((item): item is InteractiveButtonForm => item !== null);

  return parsed.length ? parsed : [emptyButton()];
}

export function WhatsAppTemplatesTab() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<WhatsAppTemplateForm>(emptyForm);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: templates } = useQuery({
    queryKey: ["whatsapp_templates"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("whatsapp_templates" as any)
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const { data, error } = await supabase.from("projects").select("id, name").order("name");
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: funnels } = useQuery({
    queryKey: ["funnels"],
    queryFn: async () => {
      const { data, error } = await supabase.from("funnels").select("id, name").order("name");
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: columns } = useQuery({
    queryKey: ["funnel_columns_all"],
    queryFn: async () => {
      const { data, error } = await supabase.from("funnel_columns").select("id, name, funnel_id").order("position");
      if (error) throw error;
      return data ?? [];
    },
  });

  const uploadMediaMutation = useMutation({
    mutationFn: async (file: File) => {
      const maxFileSize = 15 * 1024 * 1024;
      if (file.size > maxFileSize) {
        throw new Error("O arquivo deve ter no máximo 15 MB.");
      }

      const extension = file.name.includes(".") ? file.name.split(".").pop() ?? "bin" : "bin";
      const path = `templates/${crypto.randomUUID()}.${extension}`;

      const { error } = await supabase.storage.from(WHATSAPP_TEMPLATE_ASSET_BUCKET).upload(path, file, {
        upsert: true,
        contentType: file.type || "application/octet-stream",
      });
      if (error) throw error;

      const { data } = supabase.storage.from(WHATSAPP_TEMPLATE_ASSET_BUCKET).getPublicUrl(path);
      return {
        publicUrl: data.publicUrl,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        mediaType: file.type.startsWith("image/")
          ? "image"
          : file.type.startsWith("video/")
            ? "video"
            : "document" as MediaType,
      };
    },
    onSuccess: (asset) => {
      setForm((current) => ({
        ...current,
        send_media_attachment: true,
        media_url: asset.publicUrl,
        media_file_name: asset.fileName,
        media_mime_type: asset.mimeType,
        media_type: asset.mediaType,
      }));
      toast.success("Arquivo carregado com sucesso.");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Erro ao enviar arquivo");
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const validButtons = form.buttons
        .map((button) => ({
          id: button.id.trim(),
          title: button.title.trim(),
          displayText: button.displayText.trim() || button.title.trim(),
        }))
        .filter((button) => button.id && button.title && button.displayText);

      if (form.delivery_type === "buttons") {
        if (!form.interactive_title.trim()) {
          throw new Error("Informe o título da mensagem interativa.");
        }

        if (!form.interactive_footer.trim()) {
          throw new Error("Informe o rodapé da mensagem interativa.");
        }

        if (!validButtons.length) {
          throw new Error("Adicione pelo menos um botão interativo válido.");
        }
      }

      if (form.send_official_contact) {
        if (!form.official_contact_name.trim()) {
          throw new Error("Informe o nome do contato oficial.");
        }

        if (!isValidBrazilianPhone(form.official_contact_phone)) {
          throw new Error("Telefone do contato oficial invalido. Use DDD + 9 digitos.");
        }
      }

      if (form.send_media_attachment) {
        if (!form.media_url.trim()) {
          throw new Error("Informe a URL publica do arquivo.");
        }

        if (!form.media_file_name.trim()) {
          throw new Error("Informe o nome do arquivo.");
        }

        if (!form.media_mime_type.trim()) {
          throw new Error("Informe o MIME type do arquivo.");
        }
      }

      const payload = {
        name: form.name,
        body_text: form.body_text,
        project_id: form.project_id || null,
        funnel_id: form.funnel_id || null,
        stage_id: form.stage_id || null,
        is_default: form.is_default,
        active: form.active,
        delivery_type: form.delivery_type,
        interactive_title: form.delivery_type === "buttons" ? form.interactive_title.trim() : null,
        interactive_footer: form.delivery_type === "buttons" ? form.interactive_footer.trim() : null,
        buttons: form.delivery_type === "buttons" ? validButtons : [],
        send_official_contact: form.send_official_contact,
        official_contact_name: form.send_official_contact ? form.official_contact_name.trim() : null,
        official_contact_phone: form.send_official_contact ? form.official_contact_phone.trim() : null,
        official_contact_company: form.send_official_contact ? form.official_contact_company.trim() : null,
        official_contact_email: form.send_official_contact ? form.official_contact_email.trim() : null,
        official_contact_url: form.send_official_contact ? form.official_contact_url.trim() : null,
        send_media_attachment: form.send_media_attachment,
        media_type: form.send_media_attachment ? form.media_type : "document",
        media_url: form.send_media_attachment ? form.media_url.trim() : null,
        media_mime_type: form.send_media_attachment ? form.media_mime_type.trim() : null,
        media_file_name: form.send_media_attachment ? form.media_file_name.trim() : null,
      };

      if (form.id) {
        const { error } = await supabase
          .from("whatsapp_templates" as any)
          .update(payload as any)
          .eq("id", form.id);
        if (error) throw error;
        return;
      }

      const { error } = await supabase.from("whatsapp_templates" as any).insert(payload as any);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["whatsapp_templates"] });
      setDialogOpen(false);
      setForm(emptyForm);
      toast.success(form.id ? "Template WhatsApp atualizado!" : "Template WhatsApp criado!");
    },
    onError: (error: any) => toast.error(error.message || "Erro ao salvar template WhatsApp"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("whatsapp_templates" as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["whatsapp_templates"] });
      toast.success("Template WhatsApp excluído!");
    },
    onError: (error: any) => toast.error(error.message || "Erro ao excluir template WhatsApp"),
  });

  const filteredColumns = form.funnel_id
    ? (columns ?? []).filter((column) => column.funnel_id === form.funnel_id)
    : [];

  const isInteractiveTemplateInvalid =
    form.delivery_type === "buttons"
    && (
      !form.interactive_title.trim()
      || !form.interactive_footer.trim()
      || !form.buttons.some((button) => button.id.trim() && button.title.trim())
    );

  const isOfficialContactInvalid =
    form.send_official_contact
    && (!form.official_contact_name.trim() || !form.official_contact_phone.trim());

  const isMediaAttachmentInvalid =
    form.send_media_attachment
    && (!form.media_url.trim() || !form.media_mime_type.trim() || !form.media_file_name.trim());

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Templates de WhatsApp</h2>
          <p className="text-sm text-muted-foreground">
            Variaveis: {"{{contact.name}}"}, {"{{contact.phone}}"}, {"{{contact.email}}"}, {"{{stage.name}}"}, {"{{funnel.name}}"}
          </p>
        </div>
        <Button
          onClick={() => {
            setForm(emptyForm);
            setDialogOpen(true);
          }}
        >
          <Plus className="mr-1 h-4 w-4" /> Novo Template WhatsApp
        </Button>
      </div>

      {templates?.map((template: any) => (
        <Card key={template.id}>
          <CardContent className="flex items-center justify-between py-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-medium">{template.name}</p>
                {template.is_default && <Badge variant="secondary">Padrão</Badge>}
                {!template.active && <Badge variant="outline">Inativo</Badge>}
                <Badge variant="outline">{template.delivery_type === "buttons" ? "Botões" : "Texto"}</Badge>
              </div>
              <p className="line-clamp-1 text-sm text-muted-foreground">{template.body_text}</p>
              {template.delivery_type === "buttons" && (
                <p className="text-xs text-muted-foreground">
                  {Array.isArray(template.buttons) ? template.buttons.length : 0} botão(ões) configurado(s)
                </p>
              )}
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setForm({
                    id: template.id,
                    name: template.name,
                    body_text: template.body_text,
                    project_id: template.project_id,
                    funnel_id: template.funnel_id,
                    stage_id: template.stage_id,
                    is_default: Boolean(template.is_default),
                    active: Boolean(template.active),
                    delivery_type: template.delivery_type === "buttons" ? "buttons" : "text",
                    interactive_title: template.interactive_title ?? "",
                    interactive_footer: template.interactive_footer ?? "",
                    buttons: normalizeButtons(template.buttons),
                    send_official_contact: Boolean(template.send_official_contact),
                    official_contact_name: template.official_contact_name ?? "",
                    official_contact_phone: template.official_contact_phone ?? "",
                    official_contact_company: template.official_contact_company ?? "",
                    official_contact_email: template.official_contact_email ?? "",
                    official_contact_url: template.official_contact_url ?? "",
                    send_media_attachment: Boolean(template.send_media_attachment),
                    media_type: (template.media_type === "image" || template.media_type === "video" ? template.media_type : "document") as MediaType,
                    media_url: template.media_url ?? "",
                    media_mime_type: template.media_mime_type ?? "",
                    media_file_name: template.media_file_name ?? "",
                  });
                  setDialogOpen(true);
                }}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteMutation.mutate(template.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      {(!templates || templates.length === 0) && (
        <p className="py-8 text-center text-sm text-muted-foreground">Nenhum template WhatsApp criado ainda.</p>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form.id ? "Editar Template WhatsApp" : "Novo Template WhatsApp"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nome do template</Label>
              <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </div>

            <div className="space-y-2">
              <Label>Formato de envio</Label>
              <Select
                value={form.delivery_type}
                onValueChange={(value: DeliveryType) => setForm({ ...form, delivery_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Texto simples</SelectItem>
                  <SelectItem value="buttons">Botão interativo</SelectItem>
                </SelectContent>
              </Select>
              {form.delivery_type === "buttons" && (
                <p className="text-xs text-muted-foreground">
                  Botões interativos dependem do endpoint `sendButtons` da Evolution API. Se a instância não aceitar, o sistema cai para texto simples automaticamente.
                </p>
              )}
            </div>

            {form.delivery_type === "buttons" && (
              <>
                <div className="space-y-2">
                  <Label>Título da mensagem interativa</Label>
                  <Input
                    value={form.interactive_title}
                    onChange={(event) => setForm({ ...form, interactive_title: event.target.value })}
                    placeholder="Central de atendimento"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Rodapé da mensagem interativa</Label>
                  <Input
                    value={form.interactive_footer}
                    onChange={(event) => setForm({ ...form, interactive_footer: event.target.value })}
                    placeholder="Escolha uma opção"
                  />
                </div>
              </>
            )}

            <div className="space-y-3 rounded-2xl border border-border/70 p-4">
              <div className="flex items-center gap-3">
                <Switch
                  checked={form.send_media_attachment}
                  onCheckedChange={(checked) => setForm({ ...form, send_media_attachment: checked })}
                />
                <div>
                  <Label>Enviar arquivo junto com a mensagem</Label>
                  <p className="text-xs text-muted-foreground">
                    Usa `sendMedia` da Evolution. O texto da mensagem vira a legenda do arquivo, e você pode subir o arquivo direto aqui.
                  </p>
                </div>
              </div>

              {form.send_media_attachment && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Tipo de arquivo</Label>
                    <Select
                      value={form.media_type}
                      onValueChange={(value: MediaType) => setForm({ ...form, media_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="document">Documento</SelectItem>
                        <SelectItem value="image">Imagem</SelectItem>
                        <SelectItem value="video">Vídeo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Arquivo</Label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        uploadMediaMutation.mutate(file);
                        event.currentTarget.value = "";
                      }}
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadMediaMutation.isPending}
                      >
                        {uploadMediaMutation.isPending ? (
                          <>
                            <Upload className="mr-2 h-4 w-4" />
                            Enviando arquivo...
                          </>
                        ) : (
                          <>
                            <Paperclip className="mr-2 h-4 w-4" />
                            Selecionar arquivo
                          </>
                        )}
                      </Button>
                      {form.media_file_name && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          onClick={() => setForm((current) => ({
                            ...current,
                            send_media_attachment: false,
                            media_url: "",
                            media_file_name: "",
                            media_mime_type: "",
                            media_type: "document",
                          }))}
                        >
                          <X className="mr-1 h-4 w-4" />
                          Remover
                        </Button>
                      )}
                    </div>
                    {form.media_file_name && (
                      <p className="text-xs text-muted-foreground">
                        Arquivo atual: {form.media_file_name}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Nome do arquivo</Label>
                    <Input
                      value={form.media_file_name}
                      onChange={(event) => setForm({ ...form, media_file_name: event.target.value })}
                      placeholder="Apresentação.pdf"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>URL gerada automaticamente</Label>
                    <Input
                      value={form.media_url}
                      onChange={(event) => setForm({ ...form, media_url: event.target.value })}
                      readOnly
                      placeholder="https://seusite.com/arquivo.pdf"
                    />
                    <p className="text-xs text-muted-foreground">
                      Esse link é preenchido automaticamente quando você envia o arquivo pelo editor.
                    </p>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>MIME type</Label>
                    <Input
                      value={form.media_mime_type}
                      onChange={(event) => setForm({ ...form, media_mime_type: event.target.value })}
                      placeholder="application/pdf"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-2xl border border-border/70 p-4">
              <div className="flex items-center gap-3">
                <Switch
                  checked={form.send_official_contact}
                  onCheckedChange={(checked) => setForm({ ...form, send_official_contact: checked })}
                />
                <div>
                  <Label>Enviar contato oficial após a mensagem</Label>
                  <p className="text-xs text-muted-foreground">
                    Usa `sendContact` da Evolution para enviar um cartão com telefone, nome e link.
                  </p>
                </div>
              </div>

              {form.send_official_contact && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Nome do contato oficial</Label>
                    <Input
                      value={form.official_contact_name}
                      onChange={(event) => setForm({ ...form, official_contact_name: event.target.value })}
                      placeholder="Atendimento oficial"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Telefone do contato oficial</Label>
                    <PhoneInput
                      value={form.official_contact_phone}
                      onChange={(value) => {
                        const digits = value.replace(/\D/g, "");
                        const url = digits ? `https://wa.me/${digits}` : "";
                        setForm({ ...form, official_contact_phone: value, official_contact_url: url });
                      }}
                    />
                    <p className="text-xs text-muted-foreground">Apenas DDD + 9 digitos. O +55 e a URL sao preenchidos automaticamente.</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Empresa/organização</Label>
                    <Input
                      value={form.official_contact_company}
                      onChange={(event) => setForm({ ...form, official_contact_company: event.target.value })}
                      placeholder="Nina Braga"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      value={form.official_contact_email}
                      onChange={(event) => setForm({ ...form, official_contact_email: event.target.value })}
                      placeholder="contato@exemplo.com"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>URL (gerada automaticamente)</Label>
                    <Input
                      value={form.official_contact_url}
                      readOnly
                      disabled
                      placeholder="https://wa.me/5511999999999"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>{form.delivery_type === "buttons" ? "Descrição da mensagem" : "Mensagem"}</Label>
              <Textarea
                rows={8}
                value={form.body_text}
                onChange={(event) => setForm({ ...form, body_text: event.target.value })}
                placeholder="Olá {{contact.name}}, seu cadastro foi recebido com sucesso."
              />
            </div>

            {form.delivery_type === "buttons" && (
              <div className="space-y-3 rounded-2xl border border-border/70 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Botões interativos</Label>
                    <p className="text-xs text-muted-foreground">Configure até 3 opções de resposta.</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setForm((current) => ({
                      ...current,
                      buttons: current.buttons.length >= 3 ? current.buttons : [...current.buttons, emptyButton()],
                    }))}
                    disabled={form.buttons.length >= 3}
                  >
                    <Plus className="mr-1 h-4 w-4" /> Adicionar botão
                  </Button>
                </div>
                <div className="space-y-3">
                  {form.buttons.map((button, index) => (
                    <div key={button.key} className="grid gap-3 rounded-xl border border-border/60 p-3 md:grid-cols-[1fr_1fr_auto]">
                      <div className="space-y-2">
                        <Label>Texto do botão {index + 1}</Label>
                        <Input
                          value={button.title}
                          onChange={(event) => setForm((current) => ({
                            ...current,
                            buttons: current.buttons.map((item) => item.key === button.key ? { ...item, title: event.target.value } : item),
                          }))}
                          placeholder="Falar com a equipe"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>ID interno</Label>
                        <Input
                          value={button.id}
                          onChange={(event) => setForm((current) => ({
                            ...current,
                            buttons: current.buttons.map((item) => item.key === button.key ? { ...item, id: event.target.value } : item),
                          }))}
                          placeholder="falar_com_a_equipe"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Texto exibido no botão</Label>
                        <Input
                          value={button.displayText}
                          onChange={(event) => setForm((current) => ({
                            ...current,
                            buttons: current.buttons.map((item) => item.key === button.key ? { ...item, displayText: event.target.value } : item),
                          }))}
                          placeholder="Falar com a equipe"
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => setForm((current) => ({
                            ...current,
                            buttons: current.buttons.length === 1
                              ? [emptyButton()]
                              : current.buttons.filter((item) => item.key !== button.key),
                          }))}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Projeto (opcional)</Label>
                <Select value={form.project_id ?? "none"} onValueChange={(value) => setForm({ ...form, project_id: value === "none" ? null : value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Nenhum" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhum</SelectItem>
                    {projects?.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Funil (opcional)</Label>
                <Select
                  value={form.funnel_id ?? "none"}
                  onValueChange={(value) => setForm({ ...form, funnel_id: value === "none" ? null : value, stage_id: null })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Nenhum" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhum</SelectItem>
                    {funnels?.map((funnel) => (
                      <SelectItem key={funnel.id} value={funnel.id}>
                        {funnel.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {filteredColumns.length > 0 && (
              <div className="space-y-2">
                <Label>Etapa (opcional)</Label>
                <Select value={form.stage_id ?? "none"} onValueChange={(value) => setForm({ ...form, stage_id: value === "none" ? null : value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Nenhuma" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhuma</SelectItem>
                    {filteredColumns.map((column) => (
                      <SelectItem key={column.id} value={column.id}>
                        {column.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch checked={form.is_default} onCheckedChange={(checked) => setForm({ ...form, is_default: checked })} />
                <Label>Template padrão</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.active} onCheckedChange={(checked) => setForm({ ...form, active: checked })} />
                <Label>Template ativo</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => saveMutation.mutate()} disabled={!form.name || !form.body_text || isInteractiveTemplateInvalid || isOfficialContactInvalid || isMediaAttachmentInvalid}>
              {form.id ? "Salvar" : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
