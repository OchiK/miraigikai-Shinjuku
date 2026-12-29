import { MAX_TAX_YEN } from "./allocate-tax";

export type TaxInputError = "empty" | "invalid" | "tooLarge";

const WHOLE_YEN =
  /^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+|[0-9]{1,3}(?: +[0-9]{3})+)$/;

/** Accept ordinary yen notation, including full-width Japanese digits. */
export function parseTaxInput(
  input: string
): { ok: true; value: number } | { ok: false; reason: TaxInputError } {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, reason: "empty" };
  // Check the alphabet before NFKC so compatibility glyphs like ⑩ stay invalid.
  if (!/^[0-9０-９,， ¥￥円　\u00a0\u202f]+$/.test(trimmed)) {
    return { ok: false, reason: "invalid" };
  }
  const normalized = trimmed.normalize("NFKC");
  const digits = normalized.startsWith("¥")
    ? normalized.slice(1).trimStart()
    : normalized.replace(/ *円$/, "");
  if (!WHOLE_YEN.test(digits)) return { ok: false, reason: "invalid" };
  const value = Number(digits.replace(/[ ,]/g, ""));
  if (value > MAX_TAX_YEN) return { ok: false, reason: "tooLarge" };
  return { ok: true, value };
}
