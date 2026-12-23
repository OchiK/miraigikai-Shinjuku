import "server-only";
import { unstable_cache } from "next/cache";
import { findPublishedBillNamesByPrefix } from "@/features/bills/server/repositories/bill-repository";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { BUDGET_BILL_NAME_PREFIX } from "../../shared/budget-data";
import { selectBudgetBills } from "../../shared/utils/select-budget-bills";

/** 関連議案。取得に失敗しても予算の数字は読めるよう、空配列を返す */
export async function getBudgetBills() {
  try {
    return selectBudgetBills(await _getCachedBudgetBills());
  } catch (error) {
    console.error("Failed to fetch budget bills:", error);
    return [];
  }
}

const _getCachedBudgetBills = unstable_cache(
  () => findPublishedBillNamesByPrefix(BUDGET_BILL_NAME_PREFIX),
  ["budget-bills"],
  {
    revalidate: 600, // 10分
    tags: [CACHE_TAGS.BILLS],
  }
);
