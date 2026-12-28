import type { Metadata } from "next";
import { ReportChatLogPage } from "@/features/interview-report/server/components/report-chat-log-page";
import { getPublicReportById } from "@/features/interview-report/server/loaders/get-public-report-by-id";
import { routes } from "@/lib/routes";

interface ChatLogPageProps {
  params: Promise<{
    reportId: string;
  }>;
  searchParams: Promise<{
    from?: string;
  }>;
}

export async function generateMetadata({
  params,
}: ChatLogPageProps): Promise<Metadata> {
  const { reportId } = await params;
  const publicReport = await getPublicReportById(reportId).catch(() => null);

  return {
    title: "会話ログ - インタビューレポート",
    description: "AIインタビューの会話ログ",
    ...(publicReport
      ? {
          alternates: {
            canonical: routes.reportChatLog(publicReport.id),
          },
        }
      : {}),
  };
}

export default async function ChatLogPage({
  params,
  searchParams,
}: ChatLogPageProps) {
  const { reportId } = await params;
  const { from } = await searchParams;

  return (
    <ReportChatLogPage
      reportId={reportId}
      from={from === "complete" ? "complete" : undefined}
    />
  );
}
