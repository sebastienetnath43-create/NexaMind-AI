import { getDocumentProxy } from "unpdf";
import { getPageText, type PdfTextItem } from "@/lib/pdf-columns";

/** Échec d'extraction dont le message peut être montré à la personne. */
export class DocumentTextError extends Error {}

export async function extractDocumentText(name: string, bytes: Uint8Array): Promise<string> {
  const raw = name.toLowerCase().endsWith(".pdf") ? await readPdf(bytes) : decodeText(bytes);
  const text = cleanText(raw);
  if (!text) {
    throw new DocumentTextError("Aucun texte lisible n’a été trouvé. Les PDF scannés ne sont pas pris en charge.");
  }
  return text;
}

async function readPdf(bytes: Uint8Array) {
  try {
    const pdf = await getDocumentProxy(bytes);
    const pages: string[] = [];
    for (let number = 1; number <= pdf.numPages; number++) {
      const { items } = await (await pdf.getPage(number)).getTextContent();
      pages.push(getPageText(items.flatMap((item): PdfTextItem[] => {
        if (!("str" in item)) return [];
        // Matrice du texte : a et d donnent sa taille, b et c son inclinaison, e et f sa place.
        const [a, b, c, d, x, y] = item.transform as number[];
        return [{ str: item.str, x, y, width: item.width, fontSize: Math.hypot(c, d), hasEOL: item.hasEOL, isRotated: a < 0 || Math.abs(b) > Math.abs(a) * 0.1 }];
      })));
    }
    return pages.join("\n\n");
  } catch {
    throw new DocumentTextError("Ce PDF ne peut pas être lu. Il est peut-être endommagé ou protégé par un mot de passe.");
  }
}

function decodeText(bytes: Uint8Array) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    // Anciens fichiers texte enregistrés sous Windows.
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

/** PostgreSQL refuse le caractère nul ; les autres caractères de contrôle n'ont pas d'usage ici. */
function cleanText(text: string) {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .replace(/[^\S\n]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
