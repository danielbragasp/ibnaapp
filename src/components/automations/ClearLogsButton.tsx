import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAccessControl } from "@/hooks/use-access-control";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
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

type ClearLogsButtonProps = {
  logType: "email" | "whatsapp";
};

const CONFIRMATION_TEXT = "APAGAR LOGS";
const UNAUTHORIZED_MESSAGE = "Somente administradores podem apagar esses logs.";

export function ClearLogsButton({ logType }: ClearLogsButtonProps) {
  const queryClient = useQueryClient();
  const { isAdmin, isLoading } = useAccessControl();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  const queryKey = logType === "email" ? ["email_logs"] : ["whatsapp_logs"];
  const title = logType === "email" ? "Excluir logs de email" : "Excluir logs de WhatsApp";
  const description =
    logType === "email"
      ? "Isso remove permanentemente todos os registros de envio de email."
      : "Isso remove permanentemente todos os registros de envio de WhatsApp.";
  const canConfirm = confirmation.trim() === CONFIRMATION_TEXT;

  const clearLogsMutation = useMutation({
    mutationFn: async () => {
      if (!isAdmin) {
        throw new Error(UNAUTHORIZED_MESSAGE);
      }

      const { error } = await supabase.rpc("purge_automation_logs", {
        p_log_type: logType,
      });

      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey });
      toast.success("Logs excluídos com sucesso.");
      setConfirmation("");
      setOpen(false);
    },
    onError: (error: Error) => {
      toast.error(error.message || UNAUTHORIZED_MESSAGE);
    },
  });

  if (isLoading || !isAdmin) return null;

  return (
    <>
      <Button variant="destructive" size="sm" onClick={() => setOpen(true)}>
        <Trash2 className="mr-2 h-4 w-4" />
        {title}
      </Button>

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            setConfirmation("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-muted-foreground">
              Esta ação é definitiva e só pode ser executada por administradores.
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${logType}-logs-confirmation`}>
                Digite {CONFIRMATION_TEXT} para confirmar
              </Label>
              <Input
                id={`${logType}-logs-confirmation`}
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                placeholder={CONFIRMATION_TEXT}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="destructive"
              onClick={() => clearLogsMutation.mutate()}
              disabled={!canConfirm || clearLogsMutation.isPending}
            >
              {clearLogsMutation.isPending ? "Excluindo..." : "Confirmar exclusão"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
