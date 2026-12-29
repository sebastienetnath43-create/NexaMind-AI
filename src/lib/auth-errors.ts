/**
 * Refus d'envoi que Supabase ne renvoie que si le compte existe : les afficher révélerait
 * son existence. La page de récupération montre alors sa confirmation habituelle.
 */
export function revealsAccount(code: string | undefined) {
  return code === "over_email_send_rate_limit" || code === "email_address_not_authorized";
}

/** Explication d'un refus de Supabase à l'inscription, ou null si le code n'est pas prévu. */
export function getSignupRefusal(code: string) {
  if (code === "email_address_invalid") return "Cette adresse e-mail est refusée par le service. Vérifiez-la ou essayez-en une autre.";
  if (code === "email_address_not_authorized") return "Le service ne peut pas envoyer d’e-mail à cette adresse pour le moment. Essayez une autre adresse.";
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit") return "Trop de demandes ont été faites. Patientez quelques minutes puis réessayez.";
  if (code === "signup_disabled") return "La création de compte est fermée pour le moment.";
  return null;
}

/** Supabase refuse un mot de passe de plus de 72 octets ; une lettre accentuée en compte deux. */
export function isPasswordTooLong(password: string) {
  return new TextEncoder().encode(password).length > 72;
}

export const PASSWORD_TOO_LONG = "Le mot de passe est trop long. Limitez-le à 72 caractères ; une lettre accentuée compte pour deux.";
