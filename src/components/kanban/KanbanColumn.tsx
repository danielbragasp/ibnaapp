import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { ContactCard } from "./ContactCard";
import { cn } from "@/lib/utils";

interface KanbanColumnProps {
  column: { id: string; name: string; position: number };
  contactFunnels: Array<{
    id: string;
    contact_id: string;
    column_id: string;
    contacts: {
      id: string;
      name: string;
      phone: string;
      score: number;
      last_contact_at: string | null;
      classification?: string | null;
      status?: string | null;
    };
  }>;
  contactTags?: Record<string, Array<{ tag_id: string; tags: { name: string; color: string | null } | null }>>;
  onContactClick?: (contactId: string) => void;
}

export function KanbanColumn({ column, contactFunnels, contactTags, onContactClick }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const items = contactFunnels.map((cf) => cf.id);

  return (
    <div className="w-80 flex-shrink-0">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">{column.name}</h3>
        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs text-muted-foreground">
          {contactFunnels.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "min-h-[240px] space-y-3 rounded-[28px] border border-border/70 p-3 transition-colors",
          isOver ? "bg-accent/70" : "bg-panel-glass"
        )}
      >
        <SortableContext items={items} strategy={verticalListSortingStrategy}>
          {contactFunnels.map((cf) => (
            <ContactCard
              key={cf.id}
              contact={cf.contacts}
              contactFunnelId={cf.id}
              tags={contactTags?.[cf.contact_id]}
              onClick={() => onContactClick?.(cf.contact_id)}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
