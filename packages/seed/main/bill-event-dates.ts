/**
 * 議案ごとの上程日・委員会採決日・本会議採決日（slug 引き）。
 *
 * docs/verification/tools/bill_dates/extract.py が会議録から生成する。手で直さない。
 * 出典の発言は docs/verification/20261224_1200_bill-event-dates.csv。
 * committee_decided_on は、付託先の全委員会が採決を終えた日。付託を省略した議案と、
 * 会議録が未公開の委員会を含む議案は null。会議録が未公開の会期は載せない。
 */
export interface BillEventDates {
  submitted_on: string;
  committee_decided_on: string | null;
  decided_on: string;
}

export const billEventDatesBySlug: Readonly<Record<string, BillEventDates>> = {
  "shinjuku-2026-r1-gian-1": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-11",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-2": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-11",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-3": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-11",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-4": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-11",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-5": {
    submitted_on: "2026-02-17",
    committee_decided_on: "2026-02-17",
    decided_on: "2026-02-17",
  },
  "shinjuku-2026-r1-gian-6": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-19",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-7": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-8": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-9": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-10": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-11": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-12": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-13": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-14": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-15": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-16": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-19",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-17": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-18": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-19": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-20": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-21": {
    submitted_on: "2026-02-17",
    committee_decided_on: "2026-02-17",
    decided_on: "2026-02-17",
  },
  "shinjuku-2026-r1-gian-22": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-23": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-24": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-25": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-26": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-27": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-28": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-29": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-30": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-31": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-32": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-33": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-34": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-35": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-36": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-shonin-1": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-37": {
    submitted_on: "2026-03-24",
    committee_decided_on: "2026-03-24",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-38": {
    submitted_on: "2026-03-24",
    committee_decided_on: "2026-03-24",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-39": {
    submitted_on: "2026-03-24",
    committee_decided_on: "2026-03-24",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-40": {
    submitted_on: "2026-03-24",
    committee_decided_on: "2026-03-24",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-gian-41": {
    submitted_on: "2026-03-24",
    committee_decided_on: "2026-03-24",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-giin-1": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-giin-2": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-giin-3": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-giin-4": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-giin-5": {
    submitted_on: "2026-02-25",
    committee_decided_on: "2026-03-16",
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r1-giin-6": {
    submitted_on: "2026-03-24",
    committee_decided_on: null,
    decided_on: "2026-03-24",
  },
  "shinjuku-2026-r2-shonin-2": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-shonin-3": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-42": {
    submitted_on: "2026-06-10",
    committee_decided_on: "2026-06-10",
    decided_on: "2026-06-11",
  },
  "shinjuku-2026-r2-gian-43": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-17",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-44": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-45": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-46": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-47": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-48": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-16",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-49": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-50": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-51": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-52": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-53": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-54": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-55": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-56": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-57": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-58": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-59": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-60": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-61": {
    submitted_on: "2026-06-19",
    committee_decided_on: "2026-06-19",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-gian-62": {
    submitted_on: "2026-06-19",
    committee_decided_on: "2026-06-19",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-giin-7": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-giin-8": {
    submitted_on: "2026-06-11",
    committee_decided_on: "2026-06-15",
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-giin-9": {
    submitted_on: "2026-06-19",
    committee_decided_on: null,
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r2-giin-10": {
    submitted_on: "2026-06-19",
    committee_decided_on: null,
    decided_on: "2026-06-19",
  },
  "shinjuku-2026-r3-gian-63": {
    submitted_on: "2026-09-16",
    committee_decided_on: "2026-09-16",
    decided_on: "2026-09-17",
  },
  "shinjuku-2026-r3-gian-64": {
    submitted_on: "2026-09-17",
    committee_decided_on: null,
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-65": {
    submitted_on: "2026-09-17",
    committee_decided_on: null,
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-66": {
    submitted_on: "2026-09-17",
    committee_decided_on: null,
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-nintei-1": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-05",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-nintei-2": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-05",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-nintei-3": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-05",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-nintei-4": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-05",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-67": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-08",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-68": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-08",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-69": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-08",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-70": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-08",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-71": {
    submitted_on: "2026-09-17",
    committee_decided_on: null,
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-72": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-08",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-73": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-08",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-74": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-08",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-75": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-08",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-76": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-08",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-77": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-08",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-78": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-08",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-79": {
    submitted_on: "2026-09-17",
    committee_decided_on: null,
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-gian-80": {
    submitted_on: "2026-09-17",
    committee_decided_on: null,
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-doui-1": {
    submitted_on: "2026-09-17",
    committee_decided_on: null,
    decided_on: "2026-09-17",
  },
  "shinjuku-2026-r3-shimon-1": {
    submitted_on: "2026-09-17",
    committee_decided_on: null,
    decided_on: "2026-09-17",
  },
  "shinjuku-2026-r3-shimon-2": {
    submitted_on: "2026-09-17",
    committee_decided_on: null,
    decided_on: "2026-09-17",
  },
  "shinjuku-2026-r3-shimon-3": {
    submitted_on: "2026-09-17",
    committee_decided_on: null,
    decided_on: "2026-09-17",
  },
  "shinjuku-2026-r3-giin-11": {
    submitted_on: "2026-09-17",
    committee_decided_on: "2026-10-08",
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-giin-12": {
    submitted_on: "2026-09-17",
    committee_decided_on: null,
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-giin-13": {
    submitted_on: "2026-10-15",
    committee_decided_on: null,
    decided_on: "2026-10-15",
  },
  "shinjuku-2026-r3-giin-14": {
    submitted_on: "2026-10-15",
    committee_decided_on: null,
    decided_on: "2026-10-15",
  },
};
