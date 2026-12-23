import { getDecisionStepLabel } from "@mirai-gikai/shared/bills/decision-label";
import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import {
  getUiMessages,
  localizeCardStatusLabel,
} from "@/features/i18n/shared/ui-messages";
import {
  type BillTimelineEvent,
  type BillTimelineInput,
  DATE_PENDING_LABEL,
} from "./bill-timeline";

export interface LocalizedBillTimelineEvent {
  label: string;
  /** 英語が無く日本語のまま出すとき "ja" */
  labelLang?: "ja";
  dateLabel: string;
  detail?: string;
  /** detail が DB の status_note（日本語）のとき "ja" */
  detailLang?: "ja";
}

const DATE_LABEL_KEYS = {
  [DATE_PENDING_LABEL]: "pending",
  日付未定: "undecided",
  省略: "omitted",
} as const;

/** "2026-06-11" を表示言語の日付にする。実行環境のタイムゾーンに左右されない */
export function formatTimelineDate(date: string, locale: PublicLocale): string {
  return new Intl.DateTimeFormat(locale === "ja" ? "ja-JP" : "en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/**
 * 審議の経過の1件を表示言語に合わせる。
 *
 * 日本語表示ではそのまま返す。英語表示では、ステップ名と日付ラベルを UI 文言から引き、
 * 議決ステップは公式の議決用語の区別を保ったまま英語にする。
 * status_note は DB のまま日本語で出す。
 */
export function localizeBillTimelineEvent(
  event: BillTimelineEvent,
  input: BillTimelineInput,
  locale: PublicLocale
): LocalizedBillTimelineEvent {
  const isStatusNote = event.key === "decision" && event.detail !== undefined;

  if (locale === "ja") {
    return {
      label: event.label,
      dateLabel: event.date
        ? formatTimelineDate(event.date, locale)
        : event.dateLabel,
      detail: event.detail,
      detailLang: isStatusNote ? "ja" : undefined,
    };
  }

  const { timeline } = getUiMessages(locale).billDetail;
  const dateLabel = event.date
    ? formatTimelineDate(event.date, locale)
    : timeline.dateLabels[DATE_LABEL_KEYS[event.dateLabel]];

  if (event.key !== "decision") {
    // 議決前のステップの detail は、委員会付託の省略か、委員会の日付の説明だけ
    const detail = event.date
      ? timeline.committeeDateNote
      : timeline.committeeOmitted;
    return {
      label: timeline.events[event.key],
      dateLabel,
      detail: event.detail ? detail : undefined,
    };
  }

  const isDecided = event.state !== "upcoming";
  const decision = getDecisionStepLabel(input);
  const label = isDecided
    ? localizeCardStatusLabel(event.label, locale)
    : [decision.positive, decision.negative]
        .map((term) => localizeCardStatusLabel(term, locale))
        .join(timeline.decisionSeparator);

  return {
    label,
    // 対応表に無い用語は日本語のまま出るので、言語を明示する
    labelLang: /[぀-ヿ一-鿿]/.test(label) ? "ja" : undefined,
    dateLabel,
    detail: event.detail,
    detailLang: isStatusNote ? "ja" : undefined,
  };
}
