import type { CouncilSession } from "../types";

/**
 * 表示する定例会（トップの is_active の定例会、議案一覧の定例会）が、いま開会中か。
 * currentSession は今日の日付が会期内にある定例会。同じ定例会のときだけ開会中とする
 */
export function isActiveSessionInSession(
  activeSession: Pick<CouncilSession, "id"> | null,
  currentSession: Pick<CouncilSession, "id"> | null
): boolean {
  return activeSession != null && currentSession?.id === activeSession.id;
}
