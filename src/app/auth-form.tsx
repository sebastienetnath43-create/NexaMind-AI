"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { getSignupRefusal, isPasswordTooLong, PASSWORD_TOO_LONG } from "@/lib/auth-errors";
import { getSafeInternalPath } from "@/lib/safe-path";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "signup" | "login";

export function AuthForm({ mode, children }: { mode: AuthMode; children?: React.ReactNode }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const isSignup = mode === "signup";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (isSignup && !name.trim()) {
      setError("Saisissez votre nom pour créer le compte.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Saisissez une adresse e-mail valide.");
      return;
    }
    if (!password) {
      setError("Saisissez votre mot de passe.");
      return;
    }
    if (isSignup && password !== confirmation) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (isSignup && isPasswordTooLong(password)) {
      setError(PASSWORD_TOO_LONG);
      return;
    }

    setPending(true);
    try {
      const supabase = createClient();
      if (isSignup) {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } },
        });
        if (authError) throw authError;
        if (data.user?.identities?.length === 0) {
          setError("Cette adresse e-mail est déjà associée à un compte. Connectez-vous ou essayez une autre adresse.");
        } else if (data.session) {
          router.replace("/espace");
          router.refresh();
        } else if (data.user) {
          setNotice("Votre compte a été créé. Consultez votre boîte mail et confirmez votre adresse avant de vous connecter.");
        } else {
          setError("Le service n’a pas confirmé la création du compte. Vérifiez votre connexion puis réessayez.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) throw authError;
        const requested = new URLSearchParams(window.location.search).get("next");
        router.replace(getSafeInternalPath(requested));
        router.refresh();
      }
    } catch (caught) {
      const code = typeof caught === "object" && caught !== null && "code" in caught
        ? String(caught.code)
        : "";
      const message = caught instanceof Error ? caught.message.toLowerCase() : "";
      const refusal = isSignup ? getSignupRefusal(code) : null;
      if (refusal) {
        setError(refusal);
      } else if (code === "user_already_exists" || message.includes("already registered")) {
        setError("Cette adresse e-mail est déjà associée à un compte. Essayez de vous connecter.");
      } else if (message.includes("invalid login credentials")) {
        setError("Adresse e-mail ou mot de passe incorrect. Vérifiez vos identifiants puis réessayez.");
      } else if (message.includes("email not confirmed")) {
        setError("Confirmez votre adresse e-mail depuis le message reçu avant de vous connecter.");
      } else if (message.includes("password") && (message.includes("short") || message.includes("least"))) {
        setError("Le mot de passe ne respecte pas les exigences du service. Choisissez-en un plus long.");
      } else {
        setError("Le service de compte n’a pas répondu. Vérifiez votre connexion puis réessayez.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-shell">
      <Link className="brand auth-brand" href="/" aria-label="NexaMind AI, accueil">Nexa<span>Mind</span> <small>AI</small></Link>
      <section className="auth-card" aria-labelledby="auth-title">
        <p className="eyebrow">Votre espace de travail</p>
        <h1 id="auth-title">{isSignup ? "Créer votre compte" : "Connectez-vous"}</h1>
        <p className="auth-lead">{isSignup ? "Créez votre espace privé pour vos documents et vos connaissances." : "Retrouvez vos ressources et reprenez votre activité."}</p>
        {children}
        <form onSubmit={handleSubmit} noValidate>
          {isSignup && <div className="form-field"><label htmlFor="name">Nom</label><input id="name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required placeholder="Alex Martin" /></div>}
          <div className="form-field"><label htmlFor="email">Adresse e-mail</label><input id="email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="vous@exemple.fr" /></div>
          <div className="form-field"><label htmlFor="password">Mot de passe</label><input id="password" name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} placeholder={isSignup ? "6 caractères minimum" : "Votre mot de passe"} />{isSignup && <p className="field-help">Choisissez au moins 6 caractères.</p>}</div>
          {isSignup && <div className="form-field"><label htmlFor="confirmation">Confirmer le mot de passe</label><input id="confirmation" name="confirmation" type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required minLength={6} placeholder="Saisissez-le à nouveau" aria-invalid={Boolean(error && password !== confirmation)} /></div>}
          {error && <p className="form-message form-error" role="alert">{error}</p>}
          {notice && <p className="form-message form-success" role="status">{notice}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={pending}>{pending ? (isSignup ? "Création en cours…" : "Connexion…") : (isSignup ? "Créer mon compte" : "Se connecter")}</button>
        </form>
        {!isSignup && <p className="auth-switch"><Link href="/recuperation">Mot de passe oublié ?</Link></p>}
        <p className="auth-switch">{isSignup ? "Vous avez déjà un compte ?" : "Pas encore de compte ?"} <Link href={isSignup ? "/connexion" : "/inscription"}>{isSignup ? "Se connecter" : "Créer un compte"}</Link></p>
        <div className="auth-security"><span aria-hidden="true">⌑</span> Connexion sécurisée par Supabase</div>
      </section>
    </main>
  );
}
