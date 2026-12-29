/**
 * Refus d'envoi que Supabase ne renvoie que si le compte existe : les afficher révélerait
 * son existence. La page de récupération montre alors sa confirmation habituelle.
 */
export function revealsAccount(code: string | undefined) {
  return code === "over_email_send_rate_limit" || code === "email_address_not_authorized";
}
