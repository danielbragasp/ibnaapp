export const LGPD_POLICY_URL = "#";
export const LGPD_POLICY_VERSION = "";
export const LGPD_ACCEPTANCE_TEXT =
  "Declaro que li e concordo com a Política de Privacidade e autorizo o tratamento dos meus dados para as finalidades informadas.";
export const LGPD_REQUIRED_MESSAGE = "Para continuar, é necessário aceitar a Política de Privacidade.";

export type LgpdConsentPayload = {
  accepted: boolean;
  policy_url: string;
  policy_version: string;
  acceptance_text: string;
  form_url: string;
};

export function buildLgpdConsentPayload(accepted: boolean): LgpdConsentPayload {
  return {
    accepted,
    policy_url: LGPD_POLICY_URL,
    policy_version: LGPD_POLICY_VERSION,
    acceptance_text: LGPD_ACCEPTANCE_TEXT,
    form_url: window.location.href,
  };
}
