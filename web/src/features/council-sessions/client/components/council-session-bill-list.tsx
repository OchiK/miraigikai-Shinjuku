import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { ExternalLink } from "lucide-react";
import type {
  BillWithContent,
  ComingSoonBill,
} from "@/features/bills/shared/types";
import { AroundJapanese } from "@/features/i18n/client/components/around-japanese";
import { BillsInJapaneseNotice } from "@/features/i18n/client/components/bills-in-japanese-notice";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";
import { formatDateWithDots } from "@/lib/utils/date";
import type { CouncilSession } from "../../shared/types";
import { BillListWithStatusFilter } from "./bill-list-with-status-filter";

type Props = {
  session: CouncilSession;
  bills: BillWithContent[];
  comingSoonBills?: ComingSoonBill[];
  /** 今日がこの定例会の会期中か。is_active は「最新」の印で、閉会後も true のまま残る */
  isInSession: boolean;
  locale?: PublicLocale;
};

export function CouncilSessionBillList({
  session,
  bills,
  comingSoonBills = [],
  isInSession,
  locale = "ja",
}: Props) {
  const year = new Date(session.start_date).getFullYear();
  const { sessionBills, home, factionStances } = getUiMessages(locale);

  return (
    <div lang={locale} className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold leading-[1.48] text-mirai-text">
          <span lang="ja">{session.name}</span>
          {session.is_active && (
            <span className="shrink-0 rounded-full bg-primary px-3 py-0.5 text-sm font-bold text-mirai-text">
              {home.latestBadge}
            </span>
          )}
        </h1>
        <h2 className="text-sm font-bold leading-relaxed text-mirai-accent-text">
          {isInSession
            ? home.currentSessionSubtitle
            : sessionBills.submittedSubtitle}
        </h2>
        <p className="flex flex-wrap gap-x-4 text-sm font-medium text-mirai-text-secondary">
          <span>
            {home.sessionDates(
              formatDateWithDots(session.start_date),
              session.end_date ? formatDateWithDots(session.end_date) : null
            )}
          </span>
          <span>{home.billCount(bills.length)}</span>
        </p>
      </div>

      {/* 議案名・タグが日本語のままであることの案内（日本語表示では出さない） */}
      <BillsInJapaneseNotice locale={locale} />

      {/* フィルター付き議案リスト（coming soon含む） */}
      {bills.length === 0 && comingSoonBills.length === 0 ? (
        <p className="text-center py-12 text-muted-foreground">
          {sessionBills.emptyNotice}
        </p>
      ) : (
        <BillListWithStatusFilter
          bills={bills}
          comingSoonBills={comingSoonBills}
          locale={locale}
        />
      )}

      {/* 議会リンク */}
      {session.council_url && (
        <div className="flex flex-wrap items-center gap-1 text-[13px] font-medium text-mirai-text">
          <span>
            <AroundJapanese around={sessionBills.councilLinkLead(year)}>
              {session.name}
            </AroundJapanese>
          </span>
          <a
            href={session.council_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1"
          >
            {sessionBills.councilLinkText}
            <ExternalLink
              aria-hidden="true"
              className="h-3 w-3"
              strokeWidth={2.75}
            />
            <span className="sr-only">{factionStances.opensInNewTab}</span>
          </a>
        </div>
      )}
    </div>
  );
}
