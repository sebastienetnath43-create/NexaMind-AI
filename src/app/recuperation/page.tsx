"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { revealsAccount } from "@/lib/auth-errors";
import { createClient } from "@/lib/supabase/client";

export default function RecoveryPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError("Saisissez une adresse e-mail valide.");
      return;
    }

    setPending(true);
    try {
      const supabase = createClient();
      const { error: requestError } = await supabase.auth.resetPasswordForEmail(address, {
        redirectTo: `${window.location.origin}/nouveau-mot-de-passe`,
      });
      if (requestError && !revealsAccount(requestError.code)) throw requestError;
      setNotice("Si un compte est associé à cette adresse, un e-mail de récupération va être envoyé. Si vous ne recevez rien, attendez une minute puis réessayez.");
    } catch {
      setError("La demande n’a pas abouti. Vérifiez votre connexion puis réessayez.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-shell">
      <Link className="brand auth-brand" href="/" aria-label="NexaMind AI, accueil">Nexa<span>Mind</span> <small>AI</small></Link>
      <section className="auth-card" aria-labelledby="recovery-title">
        <p className="eyebrow">Aide à la connexion</p>
        <h1 id="recovery-title">Récupérer l’accès au compte</h1>
        <p className="auth-lead">Saisissez votre adresse e-mail. Si elle est associée à un compte, vous recevrez un lien de récupération.</p>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field"><label htmlFor="recovery-email">Adresse e-mail</label><input id="recovery-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="vous@exemple.fr" /></div>
          {error && <p className="form-message form-error" role="alert">{error}</p>}
          {notice && <p className="form-message form-success" role="status">{notice}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={pending}>{pending ? "Envoi en cours…" : "Envoyer le lien"}</button>
        </form>
        <p className="auth-switch">Vous vous souvenez de votre mot de passe ? <Link href="/connexion">Se connecter</Link></p>
      </section>
    </main>
  );
}
