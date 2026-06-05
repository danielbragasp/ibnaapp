import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PhoneInput, isValidBrazilianPhone } from "@/components/ui/phone-input";
import { Textarea } from "@/components/ui/textarea";
import { LgpdConsentCheckbox } from "@/components/LgpdConsentCheckbox";
import { buildLgpdConsentPayload, LGPD_REQUIRED_MESSAGE } from "@/lib/lgpd";
import { extractMetaPixelScript, getCampaignParams, getPublicFunnelConfig } from "@/lib/publicForms";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

type PublicFunnelConfig = {
  id: string;
  name: string;
  slug: string;
  public_headline: string | null;
  public_subtitle: string | null;
  public_logo_url: string | null;
  public_button_color: string | null;
  public_button_text: string | null;
  public_background_color: string | null;
  public_success_message: string | null;
  public_success_redirect_url: string | null;
  public_success_button_text: string | null;
  meta_pixel_code: string | null;
};

type PublicFunnelColumn = {
  id: string;
  name: string;
  position: number;
};

type PublicContactRegisterResponse = {
  contact_id: string;
  created_funnel_contact: boolean;
  phone: string;
};

export default function PublicRegistration() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const campaignParams = useMemo(() => getCampaignParams(location.search), [location.search]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    state: "",
    notes: "",
  });
  const [lgpdAccepted, setLgpdAccepted] = useState(false);
  const [lgpdError, setLgpdError] = useState("");

  const { data: funnel, isLoading: funnelLoading } = useQuery({
    queryKey: ["funnel-public", slug],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_public_funnel_config", { p_slug: slug! });
      if (error) throw error;
      const rows = (data ?? []) as PublicFunnelConfig[];
      if (!rows[0]) throw new Error("Formulario nao encontrado.");
      return rows[0];
    },
  });

  const { data: columns } = useQuery({
    queryKey: ["funnel-columns-public", funnel?.id],
    enabled: !!funnel?.id,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_public_funnel_columns", { p_funnel_id: funnel!.id });
      if (error) throw error;
      return ((data ?? []) as PublicFunnelColumn[]).slice(0, 1);
    },
  });

  const presentation = useMemo(() => getPublicFunnelConfig(funnel), [funnel]);
  const buttonStyle = useMemo(() => ({ background: presentation.buttonColor, color: "#FFFFFF" }), [presentation.buttonColor]);
  const shellStyle = presentation.backgroundColor ? { backgroundColor: presentation.backgroundColor } : undefined;

  useEffect(() => {
    const pixelScript = extractMetaPixelScript(presentation.metaPixelCode);
    const scriptId = "clean-crm-meta-pixel";
    const previous = document.getElementById(scriptId);
    if (previous) previous.remove();
    if (!pixelScript) return;

    const script = document.createElement("script");
    script.id = scriptId;
    script.type = "text/javascript";
    script.text = pixelScript;
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [presentation.metaPixelCode]);

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!funnel || !columns?.length) return;

    if (!lgpdAccepted) {
      setLgpdError(LGPD_REQUIRED_MESSAGE);
      toast.error(LGPD_REQUIRED_MESSAGE);
      return;
    }

    if (!isValidBrazilianPhone(form.phone)) {
      toast.error("Telefone invalido. Use +55 DDD + 9 digitos.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke<PublicContactRegisterResponse>("public-contact-register", {
        body: {
          contact: {
            name: form.name,
            phone: form.phone,
            email: form.email || null,
            city: form.city || null,
            state: form.state || null,
            notes: form.notes || null,
            utm_source: campaignParams.utm_source,
            utm_medium: campaignParams.utm_medium,
            utm_campaign: campaignParams.utm_campaign,
          },
          funnel_id: funnel.id,
          column_id: columns[0].id,
          create_funnel_entry: true,
          lgpd: buildLgpdConsentPayload(true),
        },
      });

      if (error) throw error;
      if (!data?.contact_id) throw new Error("Nao foi possivel concluir o cadastro.");

      window.fbq?.("track", "Lead");
      window.fbq?.("track", "CompleteRegistration");
      setSubmitted(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao cadastrar");
    } finally {
      setLoading(false);
    }
  };

  if (funnelLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-background"><p className="text-muted-foreground">Carregando...</p></div>;
  }

  if (!funnel) {
    return <div className="flex min-h-screen items-center justify-center bg-background"><p className="text-muted-foreground">Formulario nao encontrado.</p></div>;
  }

  if (submitted) {
    return (
      <div className="min-h-screen px-4 py-10" style={shellStyle}>
        <div className="mx-auto flex min-h-[80vh] max-w-3xl items-center justify-center">
          <Card className="w-full max-w-xl border-white/50 bg-white/85 text-center shadow-shell backdrop-blur-xl dark:border-border dark:bg-card">
            <CardContent className="space-y-5 px-8 py-10">
              <CheckCircle2 className="mx-auto h-16 w-16 text-success" />
              <h2 className="text-3xl font-bold tracking-tight">Cadastro realizado</h2>
              <p className="text-base text-muted-foreground">{presentation.successMessage}</p>
              <Button
                variant="outline"
                onClick={() => {
                  setSubmitted(false);
                  setForm({ name: "", phone: "", email: "", city: "", state: "", notes: "" });
                  setLgpdAccepted(false);
                  setLgpdError("");
                }}
              >
                Novo cadastro
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-10" style={shellStyle}>
      <div className="mx-auto max-w-3xl">
        <div className="space-y-6 rounded-[28px] border border-white/50 bg-white/80 p-8 shadow-shell backdrop-blur-xl dark:border-border dark:bg-card">
          {presentation.logoUrl ? (
            <div className="overflow-hidden rounded-2xl border border-border bg-background/60">
              <div className="relative aspect-[12/5] w-full">
                <img src={presentation.logoUrl} alt={presentation.title} className="absolute inset-0 h-full w-full object-cover" />
              </div>
            </div>
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/12">
              <Share2 className="h-8 w-8 text-primary" />
            </div>
          )}

          <div className="space-y-3">
            <h1 className="text-4xl font-bold tracking-tight text-foreground">{presentation.title}</h1>
            {presentation.subtitle ? <p className="max-w-2xl text-base leading-7 text-muted-foreground">{presentation.subtitle}</p> : null}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Nome *</Label>
              <Input value={form.name} onChange={(event) => handleChange("name", event.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Telefone *</Label>
              <PhoneInput value={form.phone} onChange={(value) => handleChange("phone", value)} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(event) => handleChange("email", event.target.value)} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Cidade</Label>
                <Input value={form.city} onChange={(event) => handleChange("city", event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Estado</Label>
                <Input value={form.state} onChange={(event) => handleChange("state", event.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Observacoes</Label>
              <Textarea value={form.notes} onChange={(event) => handleChange("notes", event.target.value)} />
            </div>

            <LgpdConsentCheckbox
              checked={lgpdAccepted}
              error={lgpdError}
              onCheckedChange={(checked) => {
                setLgpdAccepted(checked);
                if (checked) setLgpdError("");
              }}
            />
            <Button type="submit" variant="outline" className="w-full border-0 text-white hover:text-white" style={buttonStyle} disabled={loading}>
              {loading ? "Enviando..." : presentation.buttonText}
            </Button>
          </form>

        </div>
      </div>
    </div>
  );
}
