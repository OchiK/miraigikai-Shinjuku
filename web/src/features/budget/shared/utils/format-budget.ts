import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";

function round1(value: number, locale: PublicLocale): string {
  return value.toLocaleString(locale === "en" ? "en-US" : "ja-JP", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

/** 千円単位の金額を、読みやすい単位（億円・万円／billion・million）にする */
export function formatBudgetAmount(
  thousandYen: number,
  locale: PublicLocale
): string {
  // 「10,000万円」のような表記を避けるため、丸めた後の値で単位を選ぶ
  const abs = Math.abs(thousandYen);
  if (locale === "en") {
    if (abs >= 999_950) return `¥${round1(abs / 1_000_000, locale)} billion`;
    if (abs >= 1_000) return `¥${round1(abs / 1_000, locale)} million`;
    return `¥${(abs * 1_000).toLocaleString("en-US")}`;
  }
  if (abs >= 99_995) return `${round1(abs / 100_000, locale)}億円`;
  if (abs >= 10) return `${Math.round(abs / 10).toLocaleString("ja-JP")}万円`;
  return `${(abs * 1_000).toLocaleString("ja-JP")}円`;
}

/** 前年度との差。符号を文字でも示し、増減を色に頼らない */
export function formatBudgetChange(
  thousandYen: number,
  locale: PublicLocale
): string {
  if (thousandYen === 0) return locale === "en" ? "No change" : "増減なし";
  const sign = thousandYen > 0 ? "+" : "−";
  return `${sign}${formatBudgetAmount(thousandYen, locale)}`;
}

/** 全体に占める割合。0 に丸まる小さな値は「0.1%未満」とする */
export function formatBudgetShare(
  value: number,
  total: number,
  locale: PublicLocale
): string {
  const percent = (value / total) * 100;
  if (value > 0 && percent < 0.1) {
    return locale === "en" ? "under 0.1%" : "0.1%未満";
  }
  return `${percent.toFixed(1)}%`;
}
