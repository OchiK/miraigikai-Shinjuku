import { describe, expect, it } from "vitest";
import { billContentsR8_4 } from "./bill-contents-r8-4-data";
import { billContentsR8_4Giin } from "./bill-contents-r8-4-giin-data";
import fixture from "./r8-4-stance-fixture.json";
import {
  ABSTENTION_UNKNOWN,
  hasAbstention,
  R8_4_RESULTS,
  validateVoteText,
  VOTE_ABSENCE,
  VOTE_REASONS_ABSENCE,
  voteText,
  unknownSection,
} from "./r8-4-vote-text";
import { factions } from "./data";
import {
  compareStanceTable,
  dropUnseededRows,
  R8_4_FACILITY_IDENTITIES,
  R8_4_UNSEEDED_ROWS,
  R8_4_VOTE_COLUMNS,
  r8_4BillVotes,
  toFactionStanceImportRows,
  type ExtractedStanceTable,
} from "./shinjuku-faction-stances";
import {
  buildR8_4ItemKey,
  r8FourthSessionItems,
} from "./shinjuku-r8-4-inventory";

// Frozen transcription from b47a0703...; fixture is independent of seed construction.
const table = (): ExtractedStanceTable =>
  dropUnseededRows(structuredClone(fixture), R8_4_UNSEEDED_ROWS, 42).table;
const all = [...billContentsR8_4, ...billContentsR8_4Giin];

describe("R8-4 source fidelity", () => {
  it("44 PDF rows map to 42 seeded bills, 378 DB rows and explicit outcomes", () => {
    expect(fixture.rows).toHaveLength(44);
    expect(r8_4BillVotes).toHaveLength(42);
    expect(
      compareStanceTable(table(), r8_4BillVotes, R8_4_VOTE_COLUMNS)
    ).toEqual([]);
    expect(Object.keys(R8_4_RESULTS)).toHaveLength(42);
    for (const bill of r8_4BillVotes) {
      const inventory = r8FourthSessionItems.find(
        (item) => buildR8_4ItemKey(item) === bill.billKey
      )!;
      expect(R8_4_RESULTS[bill.billKey]).toBe(
        inventory.decision === "原案可決" ? "可決" : inventory.decision
      );
      expect(bill.result).toBe(R8_4_RESULTS[bill.billKey]);
    }
    const rows = toFactionStanceImportRows(
      r8_4BillVotes,
      factions,
      R8_4_VOTE_COLUMNS
    );
    expect(rows).toHaveLength(378);
    expect(
      rows.filter((row) => row.faction_name === "genekisedai")
    ).toHaveLength(42);
    expect(
      rows.filter((row) => row.faction_name === "rikken-forum")
    ).toHaveLength(42);
    expect(rows.every((row) => !Object.hasOwn(row, "notes"))).toBe(true);
  });

  it("freezes all 14 facility/designee identifiers against PDF overview text", () => {
    expect(Object.keys(R8_4_FACILITY_IDENTITIES)).toHaveLength(14);
    for (let n = 86; n <= 99; n++) {
      const key = `shinjuku-2026-r4-gian-${n}`;
      const identifiers = R8_4_FACILITY_IDENTITIES[key];
      expect(identifiers.length).toBeGreaterThanOrEqual(2);
      // Original bill-number/facility mapping is pinned independently of seed identifiers.
      const originalRow = fixture.rows[22 + n - 86];
      expect(identifiers.every((part) => originalRow.overview.normalize("NFKC").includes(part.normalize("NFKC")))).toBe(true);
      expect(
        fixture.rows.filter((row) =>
          identifiers.every((part) =>
            row.overview.normalize("NFKC").includes(part.normalize("NFKC"))
          )
        )
      ).toHaveLength(1);
    }
    expect(R8_4_FACILITY_IDENTITIES["shinjuku-2026-r4-gian-98"]).toEqual([
      "百人町地域交流館",
      "百人町児童館",
      "株式会社ポピンズエデュケア",
    ]);
  });

  it("accepts reordered facility rows by identity", () => {
    const t = table();
    t.rows.splice(22, 14, ...t.rows.slice(22, 36).reverse());
    expect(compareStanceTable(t, r8_4BillVotes, R8_4_VOTE_COLUMNS)).toEqual([]);
  });

  it("rejects a swap between two unanimous bill identities", () => {
    const votes = structuredClone(r8_4BillVotes);
    const a = votes.find((v) => v.billKey.endsWith("-87"))!;
    const b = votes.find((v) => v.billKey.endsWith("-88"))!;
    [a.identifyBy, b.identifyBy] = [b.identifyBy, a.identifyBy];
    expect(compareStanceTable(table(), votes, R8_4_VOTE_COLUMNS)).not.toEqual(
      []
    );
  });

  it("rejects missing, duplicate or ambiguous facility matches and wrong 98/99 marks", () => {
    const missing = table();
    missing.rows[22].overview = "not the facility";
    expect(
      compareStanceTable(missing, r8_4BillVotes, R8_4_VOTE_COLUMNS).join()
    ).toContain("一致行が0件");
    const duplicate = table();
    duplicate.rows[23] = structuredClone(duplicate.rows[22]);
    expect(
      compareStanceTable(duplicate, r8_4BillVotes, R8_4_VOTE_COLUMNS).join()
    ).toContain("一致行が2件");
    const votes = structuredClone(r8_4BillVotes);
    votes.find((v) => v.billKey.endsWith("-86"))!.identifyBy = ["地域センター"];
    expect(compareStanceTable(table(), votes, R8_4_VOTE_COLUMNS)).not.toEqual(
      []
    );
    const swapped = table();
    [swapped.rows[34].marks, swapped.rows[35].marks] = [
      swapped.rows[35].marks,
      swapped.rows[34].marks,
    ];
    expect(
      compareStanceTable(swapped, r8_4BillVotes, R8_4_VOTE_COLUMNS)
    ).toHaveLength(2);
  });

  it("keeps exactly 14 abstention notes and rejects losing one", () => {
    expect(
      r8_4BillVotes
        .filter((v) => v.notes)
        .map((v) => v.billKey)
        .sort()
    ).toEqual(
      [...Array.from({ length: 13 }, (_, i) => 100 + i), 114]
        .map((n) => `shinjuku-2026-r4-gian-${n}`)
        .sort()
    );
    const t = table();
    delete t.rows[1].notes;
    expect(
      compareStanceTable(t, r8_4BillVotes, R8_4_VOTE_COLUMNS).join()
    ).toContain("注記が違う");
  });
});

describe("R8-4 generated prose and outcome validation", () => {
  it("checks all 108 mayor and 18 giin variants", () => {
    expect(billContentsR8_4).toHaveLength(108);
    expect(billContentsR8_4Giin).toHaveLength(18);
    expect(validateVoteText(all)).toEqual([]);
  });
  it.each(["easy", "normal", "hard"] as const)(
    "rejects 原案可決 anywhere in a giin body at %s",
    (level) => {
      const c = billContentsR8_4Giin.find(
        (c) => c.bill_slug.endsWith("-17") && c.difficulty_level === level
      )!;
      for (const content of [
        c.content.replaceAll("可決", "原案可決"),
        `${c.content}\n原案可決`,
      ]) {
        expect(validateVoteText([{ ...c, content }]).join()).toContain(
          "議員提出議案のcontentに原案可決"
        );
      }
    }
  );
  it.each(["easy", "normal", "hard"] as const)(
    "rejects 原案可決 in giin titles and summaries at %s",
    (level) => {
      const c = billContentsR8_4Giin.find(
        (c) => c.bill_slug.endsWith("-17") && c.difficulty_level === level
      )!;
      for (const field of ["title", "summary"] as const) {
        expect(
          validateVoteText([{ ...c, [field]: `${c[field]} 原案可決` }])
        ).toEqual([
          `${c.bill_slug}:${level}: 議員提出議案の${field}に原案可決`,
        ]);
      }
    }
  );
  it.each(["easy", "normal", "hard"] as const)(
    "requires vote-date and individual-vote disclosures in giin unknowns at %s",
    (level) => {
      const c = billContentsR8_4Giin.find(
        (c) => c.bill_slug.endsWith("-18") && c.difficulty_level === level
      )!;
      const unknown = unknownSection(c.content);
      expect(unknown).toContain(VOTE_ABSENCE[level]);
      const content = c.content.replace(
        unknown,
        unknown.replace(VOTE_ABSENCE[level], "")
      );
      expect(validateVoteText([{ ...c, content }]).join()).toContain(
        "不明事項の議決日・個人投票の不記載欠落"
      );
    }
  );
  it.each([
    "easy",
    "normal",
    "hard",
  ] as const)("rejects 否決→可決 at %s", (level) => {
    const c = all.find(
      (c) =>
        c.bill_slug === "shinjuku-2026-r4-giin-15" &&
        c.difficulty_level === level
    )!;
    expect(
      validateVoteText([
        { ...c, content: c.content.replaceAll("否決", "可決") },
      ]).join()
    ).toContain("議決結果不一致");
  });
  it("rejects duplicated or missing votes and absence disclosures", () => {
    const c = billContentsR8_4.find(
      (c) => c.bill_slug.endsWith("-100") && c.difficulty_level === "easy"
    )!;
    for (const fragment of [
      voteText(c.bill_slug, "easy"),
      VOTE_ABSENCE.easy,
      VOTE_REASONS_ABSENCE.easy,
      ABSTENTION_UNKNOWN.easy,
    ]) {
      expect(
        validateVoteText([{ ...c, content: c.content.replace(fragment, "") }])
      ).not.toEqual([]);
    }
    const fragment = voteText(c.bill_slug, "easy");
    expect(
      validateVoteText([
        {
          ...c,
          content: c.content.replace(fragment, fragment + "\n" + fragment),
        },
      ])
    ).not.toEqual([]);
  });
  it("mentions abstention only for annotated bills and uses complete easy bullets", () => {
    for (const vote of r8_4BillVotes) {
      const text = voteText(vote.billKey, "easy");
      expect(text.includes("1人棄権")).toBe(hasAbstention(vote.billKey));
      expect(
        text
          .split("\n")
          .filter((s) => s.startsWith("- "))
          .every((s) => s.endsWith("。"))
      ).toBe(true);
    }
    expect(() => voteText("missing", "easy")).toThrow();
  });
});
