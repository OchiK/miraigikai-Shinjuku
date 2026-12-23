import { BUDGET_BILL_NAME_PREFIX as PREFIX } from "../budget-data";

/** 当初予算を0、補正予算を号数とする。対象外の件名は null */
function budgetOrder(rawName: string): number | null {
  const name = rawName.normalize("NFKC");
  if (name === `${PREFIX}予算`) return 0;
  const match = name.match(new RegExp(`^${PREFIX}補正予算\\(第(\\d+)号\\)$`));
  return match ? Number(match[1]) : null;
}

/** 令和8年度一般会計の当初予算と補正予算の議案を、当初予算・補正の号数順に取り出す */
export function selectBudgetBills<T extends { name: string }>(
  bills: readonly T[]
): T[] {
  return bills
    .flatMap((bill) => {
      const order = budgetOrder(bill.name);
      return order === null ? [] : [{ bill, order }];
    })
    .sort((a, b) => a.order - b.order)
    .map(({ bill }) => bill);
}
