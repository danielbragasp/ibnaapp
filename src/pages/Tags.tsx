import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";

export default function Tags() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [color, setColor] = useState("#0F4C81");

  const { data: tags } = useQuery({
    queryKey: ["tags"],
    queryFn: async () => {
      const { data } = await supabase.from("tags").select("*").order("name");
      return data ?? [];
    },
  });

  const createTag = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("tags").insert({ name, color });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      setName("");
      toast.success("Tag criada!");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteTag = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from("tags").delete().eq("id", id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tags"] }),
  });

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="border-b border-border/70 bg-[linear-gradient(135deg,hsl(var(--primary))/0.08,hsl(var(--brand-green))/0.05)] px-6 py-5">
            <h1 className="text-3xl font-bold tracking-tight">Tags</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Organize a operação com categorias visuais para classificação, segmentação e leitura rápida do relacionamento.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Nova tag</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-3">
            <Input placeholder="Nome da tag" value={name} onChange={(e) => setName(e.target.value)} className="max-w-xs" />
            <Input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-11 w-16 p-1" />
            <Button onClick={() => createTag.mutate()} disabled={!name}>
              <Plus className="mr-1 h-4 w-4" />
              Criar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-wrap gap-3 py-6">
          {tags?.map((tag) => (
            <Badge
              key={tag.id}
              variant="secondary"
              className="gap-2 px-4 py-2 text-sm"
              style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
            >
              {tag.name}
              <button onClick={() => deleteTag.mutate(tag.id)} className="hover:opacity-70">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
