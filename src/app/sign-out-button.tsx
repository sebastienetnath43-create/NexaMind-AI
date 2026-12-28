"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSignOut() {
    setPending(true);
    setError("");

    try {
      const supabase = createClient();
      const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });

      router.replace("/");
      router.refresh();

      if (signOutError) {
        setError("La session de ce navigateur est fermée, mais Supabase n’a pas confirmé sa révocation.");
      }
    } catch {
      setError("La déconnexion n’a pas abouti. Réessayez.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="session-sign-out">
      <button className="button button-secondary" type="button" onClick={handleSignOut} disabled={pending}>
        {pending ? "Déconnexion…" : "Se déconnecter"}
      </button>
      {error && <p className="form-message form-error" role="alert">{error}</p>}
    </div>
  );
}
