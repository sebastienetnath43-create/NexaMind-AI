import { NoticeProvider } from "./notice";

/** Partagé par la liste et le détail : la confirmation d'un retrait survit au retour à la liste. */
export default function ResourcesLayout({ children }: { children: React.ReactNode }) {
  return <NoticeProvider>{children}</NoticeProvider>;
}
