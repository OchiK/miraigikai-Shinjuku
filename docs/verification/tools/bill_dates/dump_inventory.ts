// 使い方: packages/seed で pnpm exec tsx ../../docs/verification/tools/bill_dates/dump_inventory.ts > inventory.json
import { isCommitteeReferralOmitted } from "../../../../packages/shared/src/bills/decision-label";
import {
  r8FirstSessionItems,
  toR8_1BillInsert,
} from "../../../../packages/seed/main/shinjuku-r8-1-inventory";
import {
  r8SecondSessionItems,
  toBillInsert,
} from "../../../../packages/seed/main/shinjuku-r8-2-inventory";
import {
  r8ThirdSessionItems,
  toR8_3BillInsert,
} from "../../../../packages/seed/main/shinjuku-r8-3-inventory";

const row = (
  session: string,
  item: { officialLabel: string; decision: string | null },
  bill: { slug?: string | null; status_note?: string | null }
) => ({
  session,
  slug: bill.slug,
  label: item.officialLabel,
  decision: item.decision,
  omitted: isCommitteeReferralOmitted(bill.status_note),
});

console.log(
  JSON.stringify([
    ...r8FirstSessionItems.map((i) => row("r8-1", i, toR8_1BillInsert(i))),
    ...r8SecondSessionItems.map((i) => row("r8-2", i, toBillInsert(i))),
    ...r8ThirdSessionItems.map((i) => row("r8-3", i, toR8_3BillInsert(i))),
  ])
);
