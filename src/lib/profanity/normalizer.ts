export type Normalized = {
    original: string;
    nfkc: string;              // Unicode NFKC + lower
    noDiacritics: string;      // sem acentos
    leetMapped: string;        // mapeia leetspeak/homógrafos
    collapsedRepeats: string;  // colapsa repetições
    noSeparators: string;      // remove separadores/pontuação/espaços entre letras
    final: string;             // pipeline completo
};

const LEET_MAP: Record<string, string> = {
    "4": "a",
    "@": "a",
    "á": "a",
    "à": "a",
    "ã": "a",
    "â": "a",
    "ä": "a",
    "1": "i",
    "!": "i",
    "í": "i",
    "ì": "i",
    "î": "i",
    "ï": "i",
    "3": "e",
    "é": "e",
    "è": "e",
    "ê": "e",
    "ë": "e",
    "0": "o",
    "ó": "o",
    "ò": "o",
    "ô": "o",
    "õ": "o",
    "ö": "o",
    "$": "s",
    "5": "s",
    "ç": "c",
    "7": "t",
};

export function normalizeText(input: string): Normalized {
    const original = input ?? "";
    const nfkc = original.normalize("NFKC").toLowerCase();

    const noDiacritics = nfkc.normalize("NFD").replace(/\p{Diacritic}/gu, "");

    const leetMapped = Array.from(noDiacritics)
        .map((ch) => LEET_MAP[ch] ?? ch)
        .join("");

    const collapsedRepeats = leetMapped.replace(/(\p{Letter})\1{2,}/gu, "$1$1");

    const noSeparators = collapsedRepeats.replace(/[\s\p{P}\p{S}_]+/gu, "");

    const final = noSeparators;

    return {
        original,
        nfkc,
        noDiacritics,
        leetMapped,
        collapsedRepeats,
        noSeparators,
        final,
    };
}