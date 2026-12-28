import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { getBillsByCouncilSession } from "@/features/bills/server/loaders/get-bills-by-council-session";
import { getComingSoonBillsBySession } from "@/features/bills/server/loaders/get-coming-soon-bills-by-session";
import { CouncilSessionBillList } from "@/features/council-sessions/client/components/council-session-bill-list";
import { getCouncilSessionBySlug } from "@/features/council-sessions/server/loaders/get-council-session-by-slug";
import { getCurrentCouncilSession } from "@/features/council-sessions/server/loaders/get-current-council-session";
import { isActiveSessionInSession } from "@/features/council-sessions/shared/utils/is-active-session-in-session";
import { getLocale } from "@/features/i18n/server/loaders/get-locale";
import { routes } from "@/lib/routes";
import { getJapanTime } from "@/lib/utils/date";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [session, locale] = await Promise.all([
    getCouncilSessionBySlug(slug),
    getLocale(),
  ]);

  if (!session) {
    return {
      title:
        locale === "en"
          ? "Council session not found"
          : "定例会が見つかりません",
    };
  }

  return {
    title:
      locale === "en"
        ? `Bills in ${session.name} | ${siteConfig.english.siteName}`
        : `${session.name}の議案一覧 | ${siteConfig.siteName}`,
    description:
      locale === "en"
        ? `List of bills submitted during ${session.name} (${session.start_date}–${session.end_date}).`
        : `${session.name}（${session.start_date}〜${session.end_date}）に上程された議案の一覧です。`,
    alternates: {
      canonical: routes.sessionBills(session.slug ?? slug),
    },
  };
}

export default async function SessionBillsPage({ params }: Props) {
  const { slug } = await params;
  const session = await getCouncilSessionBySlug(slug);

  if (!session) {
    notFound();
  }

  const [bills, comingSoonBills, currentSession, locale] = await Promise.all([
    getBillsByCouncilSession(session.id),
    getComingSoonBillsBySession(session.id),
    getCurrentCouncilSession(getJapanTime()),
    getLocale(),
  ]);

  return (
    <Container className="pt-24 pb-8 md:pt-8">
      <Suspense>
        <CouncilSessionBillList
          session={session}
          bills={bills}
          comingSoonBills={comingSoonBills}
          isInSession={isActiveSessionInSession(session, currentSession)}
          locale={locale}
        />
      </Suspense>
    </Container>
  );
}
