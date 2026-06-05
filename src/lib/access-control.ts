export const APP_AREAS = [
  { key: "dashboard", label: "Dashboard", path: "/dashboard" },
  { key: "funnels", label: "Funis", path: "/crm/funis" },
  { key: "contacts", label: "Contatos", path: "/crm/contatos" },
  { key: "tags", label: "Tags", path: "/tags" },
  { key: "settings", label: "Configurações", path: "/configuracoes" },
] as const;

export type AppAreaKey = typeof APP_AREAS[number]["key"];

export const CONTACT_FIELDS = [
  { key: "name", label: "Nome" },
  { key: "phone", label: "Telefone" },
  { key: "email", label: "Email" },
  { key: "birthday", label: "Data de aniversário" },
  { key: "role", label: "Cargo" },
  { key: "classification", label: "Classificação" },
  { key: "status", label: "Status" },
  { key: "score", label: "Score" },
  { key: "city", label: "Cidade" },
  { key: "state", label: "Estado" },
  { key: "neighborhood", label: "Bairro" },
  { key: "address", label: "Endereço" },
  { key: "instagram", label: "Instagram" },
  { key: "spouse_name", label: "Cônjuge" },
  { key: "notes", label: "Observações" },
] as const;

export type ContactFieldKey = typeof CONTACT_FIELDS[number]["key"];

export const DEFAULT_ALLOWED_AREAS = APP_AREAS.map((area) => area.key);
export const DEFAULT_VISIBLE_CONTACT_FIELDS = CONTACT_FIELDS.map((field) => field.key);

export function normalizeAreaList(value: unknown): AppAreaKey[] {
  if (!Array.isArray(value)) return [...DEFAULT_ALLOWED_AREAS];
  const allowed = new Set(DEFAULT_ALLOWED_AREAS);
  return value.filter((item): item is AppAreaKey => typeof item === "string" && allowed.has(item as AppAreaKey));
}

export function normalizeContactFieldList(value: unknown): ContactFieldKey[] {
  if (!Array.isArray(value)) return [...DEFAULT_VISIBLE_CONTACT_FIELDS];
  const allowed = new Set(DEFAULT_VISIBLE_CONTACT_FIELDS);
  return value.filter((item): item is ContactFieldKey => typeof item === "string" && allowed.has(item as ContactFieldKey));
}

