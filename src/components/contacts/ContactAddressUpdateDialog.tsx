import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { CepInput } from "@/components/ui/cep-input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AddressContact = {
  id: string;
  name: string;
  phone: string;
  zip_code?: string | null;
  address?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
};

type ContactAddressUpdateDialogProps = {
  contact: AddressContact | null | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
};

const EMPTY_FORM = {
  zip_code: "",
  address: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
};

export function ContactAddressUpdateDialog({
  contact,
  open,
  onOpenChange,
  onSaved,
}: ContactAddressUpdateDialogProps) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!open || !contact) {
      setForm(EMPTY_FORM);
      return;
    }

    setForm({
      ...EMPTY_FORM,
      zip_code: contact.zip_code || "",
      address: contact.address || "",
      neighborhood: contact.neighborhood || "",
      city: contact.city || "",
      state: contact.state || "",
    });
  }, [contact, open]);

  const updateAddress = useMutation({
    mutationFn: async () => {
      if (!contact) throw new Error("Contato não encontrado.");
      if (!form.zip_code.trim()) throw new Error("Informe o CEP.");
      if (!form.address.trim()) throw new Error("Informe a rua.");
      if (!form.number.trim()) throw new Error("Informe o número.");

      const addressWithNumber = `${form.address.trim()}, ${form.number.trim()}`;
      const fullAddress = form.complement.trim()
        ? `${addressWithNumber} - ${form.complement.trim()}`
        : addressWithNumber;

      const { error } = await supabase
        .from("contacts")
        .update({
          zip_code: form.zip_code.replace(/\D/g, ""),
          address: fullAddress,
          neighborhood: form.neighborhood.trim() || null,
          city: form.city.trim() || null,
          state: form.state.trim() || null,
          last_contact_at: new Date().toISOString(),
        })
        .eq("id", contact.id);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Endereço atualizado com sucesso.");
      onSaved?.();
      onOpenChange(false);
    },
    onError: (error: Error) => toast.error(error.message || "Erro ao atualizar endereço"),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Atualizar endereço</DialogTitle>
          <DialogDescription>
            Digite o CEP para preencher rua, bairro, cidade e estado. Depois informe o número para salvar no contato.
          </DialogDescription>
        </DialogHeader>

        {contact ? (
          <div className="rounded-2xl border border-border/70 bg-background/70 p-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">{contact.name}</p>
                <p className="text-muted-foreground">{contact.phone}</p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="grid gap-4 py-2">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-address-cep">CEP</Label>
              <CepInput
                id="contact-address-cep"
                value={form.zip_code}
                onChange={(value) => setForm((current) => ({ ...current, zip_code: value }))}
                onAddressFound={(address) =>
                  setForm((current) => ({
                    ...current,
                    address: address.address,
                    neighborhood: address.neighborhood,
                    city: address.city,
                    state: address.state,
                  }))
                }
                disabled={!contact}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-address-number">Número</Label>
              <Input
                id="contact-address-number"
                value={form.number}
                onChange={(event) => setForm((current) => ({ ...current, number: event.target.value }))}
                placeholder="Ex.: 123"
                disabled={!contact}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-address-street">Rua</Label>
            <Input
              id="contact-address-street"
              value={form.address}
              onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))}
              placeholder="Rua, avenida ou estrada"
              disabled={!contact}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="contact-address-neighborhood">Bairro</Label>
              <Input
                id="contact-address-neighborhood"
                value={form.neighborhood}
                onChange={(event) => setForm((current) => ({ ...current, neighborhood: event.target.value }))}
                disabled={!contact}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-address-city">Cidade</Label>
              <Input
                id="contact-address-city"
                value={form.city}
                onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))}
                disabled={!contact}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-address-state">Estado</Label>
              <Input
                id="contact-address-state"
                value={form.state}
                onChange={(event) => setForm((current) => ({ ...current, state: event.target.value }))}
                disabled={!contact}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-address-complement">Complemento opcional</Label>
            <Input
              id="contact-address-complement"
              value={form.complement}
              onChange={(event) => setForm((current) => ({ ...current, complement: event.target.value }))}
              placeholder="Casa, apto, bloco, referência..."
              disabled={!contact}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={() => updateAddress.mutate()} disabled={!contact || updateAddress.isPending}>
            {updateAddress.isPending ? "Salvando..." : "Salvar endereço"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
