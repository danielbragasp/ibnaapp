import { isSameDay } from "date-fns";
import { supabase } from "@/integrations/supabase/client";

export type FunnelMetric = {
  funnelId: string;
  funnelName: string;
  totalContacts: number;
};

export type DashboardMetrics = {
  newContactsToday: number;
  totalContacts: number;
  totalFunnels: number;
  funnelMetrics: FunnelMetric[];
};

export async function fetchDashboardMetrics(): Promise<DashboardMetrics> {
  const [contactsResult, funnelsResult, contactFunnelsResult] = await Promise.all([
    supabase.from("contacts").select("id, created_at").order("created_at", { ascending: false }),
    supabase.from("funnels").select("id, name").order("name"),
    supabase.from("contact_funnel").select("contact_id, funnel_id"),
  ]);

  if (contactsResult.error) throw contactsResult.error;
  if (funnelsResult.error) throw funnelsResult.error;
  if (contactFunnelsResult.error) throw contactFunnelsResult.error;

  const today = new Date();
  const contacts = contactsResult.data ?? [];
  const funnels = funnelsResult.data ?? [];
  const contactFunnels = contactFunnelsResult.data ?? [];

  const funnelCountMap = new Map<string, number>();
  contactFunnels.forEach((contactFunnel) => {
    funnelCountMap.set(contactFunnel.funnel_id, (funnelCountMap.get(contactFunnel.funnel_id) ?? 0) + 1);
  });

  return {
    newContactsToday: contacts.filter((contact) => isSameDay(new Date(contact.created_at), today)).length,
    totalContacts: contacts.length,
    totalFunnels: funnels.length,
    funnelMetrics: funnels.map((funnel) => ({
      funnelId: funnel.id,
      funnelName: funnel.name,
      totalContacts: funnelCountMap.get(funnel.id) ?? 0,
    })),
  };
}
