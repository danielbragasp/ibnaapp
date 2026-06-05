import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ClearLogsButton } from "@/components/automations/ClearLogsButton";

export function WhatsAppLogsTab() {
  const { data: logs } = useQuery({
    queryKey: ["whatsapp_logs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("whatsapp_logs" as any)
        .select("*, contacts(name)")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });

  const statusColor = (status: string) => {
    if (status === "sent") return "default";
    if (status === "logged") return "secondary";
    if (status === "error") return "destructive";
    return "outline";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold">Logs de WhatsApp</h2>
        <ClearLogsButton logType="whatsapp" />
      </div>

      {logs && logs.length > 0 ? (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>WhatsApp</TableHead>
                <TableHead>Mensagem</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Erro</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log: any) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs">{format(new Date(log.created_at), "dd/MM/yyyy HH:mm")}</TableCell>
                  <TableCell>{log.contacts?.name ?? "-"}</TableCell>
                  <TableCell className="text-xs">{log.recipient_phone}</TableCell>
                  <TableCell className="max-w-[340px] text-xs">{log.message_text ?? "-"}</TableCell>
                  <TableCell>
                    <Badge variant={statusColor(log.status) as any}>{log.status}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-destructive">{log.error ?? ""}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">Nenhum log de WhatsApp ainda.</p>
      )}
    </div>
  );
}
