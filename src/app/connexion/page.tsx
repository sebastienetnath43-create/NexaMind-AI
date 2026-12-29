import { Suspense } from "react";
import { AuthForm } from "@/app/auth-form";

type SearchParams = Promise<{ next?: string | string[] }>;

/** Une page interne renvoie ici avec « next » quand la session est absente ou expirée. */
async function SessionNotice({ searchParams }: { searchParams: SearchParams }) {
  const { next } = await searchParams;
  if (!next) return null;
  return <p className="form-message form-info" role="status">Votre session a expiré ou n’est pas encore ouverte. Connectez-vous pour revenir à la page demandée.</p>;
}

export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  return <AuthForm mode="login"><Suspense fallback={null}><SessionNotice searchParams={searchParams} /></Suspense></AuthForm>;
}
