import type { CouncilSession } from "@/features/council-sessions/shared/types";
import { routes } from "@/lib/routes";

export function getSessionBillsPath(
  session: Pick<CouncilSession, "slug"> | null | undefined
): string | null {
  return session?.slug?.trim() ? routes.sessionBills(session.slug) : null;
}
