import {
  getBillStatusLabel,
  getDecisionStepLabel,
  isCommitteeReferralOmitted,
} from "@mirai-gikai/shared/bills/decision-label";
import type { BillStatusEnum } from "../types";
import { getCurrentStep } from "./bill-progress";

export interface BillTimelineInput {
  status: BillStatusEnum;
  /** bills.status_note。公式の議決用語を含む想定 */
  statusNote?: string | null;
  /** 会議録で確認した日付（YYYY-MM-DD）。未確認なら null */
  submittedOn?: string | null;
  committeeDecidedOn?: string | null;
  decidedOn?: string | null;
}

/** 到達済みだが、会議録で日付を確認できていない段階 */
export const DATE_PENDING_LABEL = "会議録で日付を確認できていません";

/**
 * 審議の経過（縦並びタイムライン）の1件分。
 *
 * デザインシステム定義 §9-7 の「日付＋出来事の縦並び」に対応する。
 * 日付は会議録で確認したものだけを出す。確認できない段階は推測せず、
 * 到達済みなら会議録で未確認、未到達なら「日付未定」と明示する。
 */
export type BillTimelineEventState = "done" | "current" | "upcoming";

export interface BillTimelineEvent {
  /** レンダリング時の key。ステップ順に固定の識別子を振る */
  key: "submitted" | "in_committee" | "plenary_session" | "decision";
  label: string;
  /** 会議録で確認した日付（YYYY-MM-DD）。あれば dateLabel の代わりに出す */
  date?: string;
  /**
   * 日付が無いときの表示ラベル。
   * 委員会付託を省略した議案の「委員会での審査」は、行われていないので「省略」
   */
  dateLabel: typeof DATE_PENDING_LABEL | "日付未定" | "省略";
  /** 補足（議決済みの場合の status_note など）。無ければ undefined */
  detail?: string;
  state: BillTimelineEventState;
}

/** 委員会の審査は複数日にわたるため、どの日を出しているかを示す */
const COMMITTEE_DATE_NOTE =
  "委員会で採決した日。複数の委員会で審査した場合は、最後の採決日";

const PRE_DECISION_EVENTS: {
  key: Exclude<BillTimelineEvent["key"], "decision">;
  label: string;
}[] = [
  { key: "submitted", label: "議案の上程" },
  { key: "in_committee", label: "委員会での審査" },
  { key: "plenary_session", label: "本会議での採決" },
];

function resolveState(
  stepNumber: number,
  currentStep: number
): BillTimelineEventState {
  if (stepNumber < currentStep) return "done";
  if (stepNumber === currentStep) return "current";
  return "upcoming";
}

function resolveDateLabel(
  state: BillTimelineEventState
): BillTimelineEvent["dateLabel"] {
  return state === "upcoming" ? "日付未定" : DATE_PENDING_LABEL;
}

/** 未到達の段階には、値があっても日付を出さない */
function resolveDate(
  state: BillTimelineEventState,
  date: string | null | undefined
): string | undefined {
  return state === "upcoming" ? undefined : (date ?? undefined);
}

/**
 * 議案のステータスから審議の経過を組み立てる。
 *
 * 最終ステップの見出しは議決用語によって変わる。専決処分の承認（status = approved）を
 * 「可決」と書くと存在しない議決を示すことになるため、用語は status_note から取る。
 */
export function buildBillTimeline(
  input: BillTimelineInput
): BillTimelineEvent[] {
  const currentStep = getCurrentStep(input.status);
  const decision = getDecisionStepLabel(input);
  const committeeOmitted = isCommitteeReferralOmitted(input.statusNote);

  const dates = {
    submitted: input.submittedOn,
    in_committee: input.committeeDecidedOn,
    plenary_session: input.decidedOn,
  };

  const events: BillTimelineEvent[] = PRE_DECISION_EVENTS.map(
    ({ key, label }, index) => {
      const state = resolveState(index + 1, currentStep);

      // 付託を省略した議案で、委員会の審査を済んだものとして示さない
      if (key === "in_committee" && committeeOmitted && state !== "upcoming") {
        return {
          key,
          label,
          dateLabel: "省略",
          detail: "委員会への付託を省略し、本会議で採決",
          state,
        };
      }

      const date = resolveDate(state, dates[key]);
      return {
        key,
        label,
        date,
        dateLabel: resolveDateLabel(state),
        detail:
          key === "in_committee" && date ? COMMITTEE_DATE_NOTE : undefined,
        state,
      };
    }
  );

  const decisionStep = PRE_DECISION_EVENTS.length + 1;
  const decisionState = resolveState(decisionStep, currentStep);
  const isDecided = decisionState === "done" || decisionState === "current";

  events.push({
    key: "decision",
    label: isDecided
      ? getBillStatusLabel(input)
      : `${decision.positive}／${decision.negative}`,
    detail: isDecided ? input.statusNote?.trim() || undefined : undefined,
    date: resolveDate(decisionState, input.decidedOn),
    dateLabel: resolveDateLabel(decisionState),
    state: decisionState,
  });

  return events;
}
