import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { ExternalLink } from "lucide-react";
import { QUESTION_SOURCES } from "@/features/councilors/shared/constants";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";
import type { BillStatusEnum } from "../../../shared/types";
import type { BillTimelineEvent } from "../../../shared/utils/bill-timeline";
import { buildBillTimeline } from "../../../shared/utils/bill-timeline";
import { localizeBillTimelineEvent } from "../../../shared/utils/localize-bill-timeline";

interface BillDeliberationTimelineProps {
  status: BillStatusEnum;
  statusNote?: string | null;
  submittedOn?: string | null;
  committeeDecidedOn?: string | null;
  decidedOn?: string | null;
  locale?: PublicLocale;
}

/** 到達済みの節だけテラコッタで塗り、未到達は面の色に落とす */
function nodeClassName(state: BillTimelineEvent["state"]): string {
  if (state === "current") {
    return "bg-terracotta-500 ring-4 ring-terracotta-200";
  }
  if (state === "done") {
    return "bg-terracotta-500";
  }
  return "bg-neutral-300";
}

function labelClassName(state: BillTimelineEvent["state"]): string {
  // 未到達も本文サイズなので、地に対し4.5:1を満たす neutral-700 までに留める
  return state === "upcoming" ? "text-mirai-text-muted" : "text-mirai-text";
}

/**
 * 審議の経過（デザインシステム定義 §9-7）。
 *
 * 出来事を縦並びで示す。日付は会議録で確認したものだけを出し、
 * 確認できない段階は推測せずに、その旨を示す。
 */
export function BillDeliberationTimeline({
  status,
  statusNote,
  submittedOn,
  committeeDecidedOn,
  decidedOn,
  locale = "ja",
}: BillDeliberationTimelineProps) {
  const input = {
    status,
    statusNote,
    submittedOn,
    committeeDecidedOn,
    decidedOn,
  };
  const events = buildBillTimeline(input);
  const messages = getUiMessages(locale).billDetail.timeline;
  const hasDate = events.some((event) => event.date);

  return (
    <section aria-labelledby="bill-timeline-heading" lang={locale}>
      <h2
        className="mb-4 font-bold font-heading text-mirai-text text-xl"
        id="bill-timeline-heading"
      >
        {messages.heading}
      </h2>

      <ol className="rounded-xl bg-card p-6 shadow-mirai-sm">
        {events.map((event, index) => {
          const isLast = index === events.length - 1;
          const text = localizeBillTimelineEvent(event, input, locale);

          return (
            <li className="flex gap-4" key={event.key}>
              {/* 丸印と接続線 */}
              <div className="flex flex-col items-center">
                <span
                  aria-hidden="true"
                  className={`mt-1.5 size-3 shrink-0 rounded-full ${nodeClassName(event.state)}`}
                />
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="w-0.5 flex-1 bg-neutral-300"
                  />
                )}
              </div>

              <div className={isLast ? "pb-0" : "pb-6"}>
                <p className="text-mirai-text-muted text-sm leading-[1.75]">
                  {event.date ? (
                    <time dateTime={event.date}>{text.dateLabel}</time>
                  ) : (
                    text.dateLabel
                  )}
                </p>
                <p
                  className={`font-bold text-base leading-[1.9] ${labelClassName(event.state)}`}
                  lang={text.labelLang}
                >
                  {text.label}
                </p>
                {text.detail && (
                  <p
                    className="text-mirai-text-muted text-sm leading-[1.9]"
                    lang={text.detailLang}
                  >
                    {text.detail}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {hasDate && (
        <a
          className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-mirai-accent-text text-sm underline underline-offset-4"
          href={QUESTION_SOURCES.minutes.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          {messages.dateSource}
          <ExternalLink
            aria-hidden="true"
            className="size-4 shrink-0"
            strokeWidth={2.75}
          />
        </a>
      )}
    </section>
  );
}
