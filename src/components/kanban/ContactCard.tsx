import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card } from "@/components/ui/card";
import { HeatIndicator } from "./HeatIndicator";
import { Badge } from "@/components/ui/badge";
import { GripVertical, Phone } from "lucide-react";

interface ContactCardProps {
  contact: {
    id: string;
    name: string;
    phone: string;
    score: number;
    last_contact_at: string | null;
    classification?: string | null;
    status?: string | null;
  };
  contactFunnelId: string;
  tags?: Array<{ tag_id: string; tags: { name: string; color: string | null } | null }>;
  onClick?: () => void;
}

export function ContactCard({ contact, contactFunnelId, tags, onClick }: ContactCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: contactFunnelId,
    data: { type: "contact", contact, contactFunnelId },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className="cursor-grab p-3 transition-all duration-200 active:cursor-grabbing hover:-translate-y-0.5 hover:shadow-[0_18px_35px_rgba(15,23,42,0.10)]"
    >
      <div className="flex items-start gap-2">
        <button {...attributes} {...listeners} className="mt-1 text-muted-foreground hover:text-foreground">
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="flex-1 min-w-0" onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onClick?.()}>
          <div className="flex items-center justify-between">
            <p className="font-medium text-sm truncate hover:underline cursor-pointer">{contact.name}</p>
            <HeatIndicator lastContactAt={contact.last_contact_at} manualStatus={contact.status} showLabel />
          </div>
          {contact.classification && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 mt-0.5">{contact.classification}</Badge>
          )}
          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
            <Phone className="h-3 w-3" />
            <span>{contact.phone}</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs font-medium text-primary">Score: {contact.score}</span>
          </div>
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {tags.map(ct => (
                <Badge
                  key={ct.tag_id}
                  variant="secondary"
                  className="text-[10px] px-1.5 py-0"
                  style={{ backgroundColor: ct.tags?.color + "20", color: ct.tags?.color || undefined }}
                >
                  {ct.tags?.name}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
