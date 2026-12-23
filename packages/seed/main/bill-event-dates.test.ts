import { readFileSync } from "node:fs";
import { isCommitteeReferralOmitted } from "@mirai-gikai/shared/bills/decision-label";
import { describe, expect, it } from "vitest";
import { billEventDatesBySlug } from "./bill-event-dates";
import { billSessionSlugByBillSlug, bills } from "./data";

const [header, ...lines] = readFileSync(
  new URL(
    "../../../docs/verification/20261224_1200_bill-event-dates.csv",
    import.meta.url
  ),
  "utf-8"
)
  .replace(/^\uFEFF/, "")
  .trim()
  .split(/\r?\n/)
  .map((line) => line.split(","));
const evidence = lines.map(
  (cells) =>
    Object.fromEntries(header.map((name, i) => [name, cells[i]])) as Record<
      string,
      string
    >
);

describe("議案の日付", () => {
  it("会議録が公開済みの3会期の全議案にあり、R8-4には無い", () => {
    const dated = bills.filter((bill) => bill.submitted_on);
    const expected = bills.filter(
      (bill) => billSessionSlugByBillSlug[bill.slug ?? ""] !== "r8-4"
    );
    expect(dated).toHaveLength(105);
    expect(dated).toEqual(expected);
  });

  it("出典のCSVと一致する", () => {
    expect(
      Object.fromEntries(
        evidence.map((row) => [
          row.slug,
          {
            submitted_on: row.submitted_on,
            committee_decided_on: row.committee_decided_on || null,
            decided_on: row.decided_on,
          },
        ])
      )
    ).toEqual(billEventDatesBySlug);
  });

  it("どの日付にも、会議録の発言への出典がある", () => {
    for (const row of evidence) {
      for (const [date, source] of [
        [row.submitted_on, row.submitted_source],
        [row.committee_decided_on, row.committee_source],
        [row.decided_on, row.decided_source],
      ]) {
        expect(Boolean(source), row.slug).toBe(Boolean(date));
        if (source) {
          expect(source).toMatch(/council_id=\d+&schedule_id=\d+&minute_id=\d+$/);
        }
      }
    }
  });

  it("委員会の日付が無いのは、付託の省略か、会議録が未公開の委員会だけ", () => {
    for (const row of evidence) {
      const bill = bills.find((b) => b.slug === row.slug);
      const omitted = isCommitteeReferralOmitted(bill?.status_note);
      expect(row.committees === "", row.slug).toBe(omitted);
      expect(row.committee_decided_on === "", row.slug).toBe(
        omitted || row.committee_missing !== ""
      );
    }
  });
});
