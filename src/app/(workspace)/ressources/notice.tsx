"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";

const NOTICE_DURATION = 8000;
const NoticeContext = createContext<(message: string) => void>(() => {});

/** Donne la fonction qui affiche une confirmation en bas de l'écran. */
export function useNotice() {
  return useContext(NoticeContext);
}

export function NoticeProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const notify = useCallback((next: string) => {
    clearTimeout(timer.current);
    setMessage(next);
    if (next) timer.current = setTimeout(() => setMessage(""), NOTICE_DURATION);
  }, []);

  return <NoticeContext value={notify}>
    {children}
    {/* Toujours présent : un lecteur d'écran n'annonce que les changements d'une zone déjà affichée. */}
    <div className="notice" role="status">
      {message && <p className="form-message form-success">{message}<button className="text-button" type="button" onClick={() => notify("")}>Fermer</button></p>}
    </div>
  </NoticeContext>;
}
