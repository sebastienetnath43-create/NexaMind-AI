"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { isPasswordTooLong, PASSWORD_TOO_LONG } from "@/lib/auth-errors";
import { hasRejectedRecoveryLink } from "@/lib/recovery-link";
import { createClient } from "@/lib/supabase/client";

type LinkState = "checking" | "valid" | "invalid";

async function checkRecoveryLink(): Promise<LinkState> {
  try {
    const { data } = await createClient().auth.getSession();
    // Une session seule ne suffit pas : elle peut appartenir à un autre compte que celui du lien.
    if (hasRejectedRecoveryLink(window.location.search, window.location.hash)) return "invalid";
    return data.session ? "valid" : "invalid";
  } catch {
    return "invalid";
  }
}

function getPasswordError(caught: unknown) {
  const code = typeof caught === "object" && caught !== null && "code" in caught ? caught.code : "";
  if (code === "same_password") return "Choisissez un mot de passe différent de l’ancien.";
  if (code === "weak_password") return "Ce mot de passe est trop simple. Choisissez-en un plus long.";
  return "Le mot de passe n’a pas pu être enregistré. Vérifiez votre connexion puis réessayez.";
}

export default function NewPasswordPage() {
  const router = useRouter();
  const [link, setLink] = useState<LinkState>("checking");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    void checkRecoveryLink().then((state) => { if (active) setLink(state); });
    return () => { active = false; };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 6) return setError("Le mot de passe doit contenir au moins 6 caractères.");
    if (isPasswordTooLong(password)) return setError(PASSWORD_TOO_LONG);
    if (password !== confirmation) return setError("Les mots de passe ne correspondent pas.");

    setPending(true);
    try {
      const { error: updateError } = await createClient().auth.updateUser({ password });
      if (updateError) throw updateError;
      router.replace("/espace");
      router.refresh();
    } catch (caught) {
      setError(getPasswordError(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-shell">
      <Link className="brand auth-brand" href="/" aria-label="NexaMind AI, accueil">Nexa<span>Mind</span> <small>AI</small></Link>
      <section className="auth-card" aria-labelledby="new-password-title">
        <p className="eyebrow">Aide à la connexion</p>
        <h1 id="new-password-title">Choisir un nouveau mot de passe</h1>
        {link === "checking" && <p className="auth-lead" role="status">Vérification du lien…</p>}
        {link === "invalid" && <>
          <p className="form-message form-error" role="alert">Ce lien n’est plus valable, ou il a été ouvert dans un autre navigateur que celui de la demande.</p>
          <p className="auth-switch"><Link href="/recuperation">Demander un nouveau lien</Link></p>
        </>}
        {link === "valid" && <form onSubmit={handleSubmit} noValidate>
          <div className="form-field"><label htmlFor="new-password">Nouveau mot de passe</label><input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} /><p className="field-help">Choisissez au moins 6 caractères.</p></div>
          <div className="form-field"><label htmlFor="new-password-confirmation">Confirmer le mot de passe</label><input id="new-password-confirmation" type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required minLength={6} /></div>
          {error && <p className="form-message form-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer le mot de passe"}</button>
        </form>}
      </section>
    </main>
  );
}
