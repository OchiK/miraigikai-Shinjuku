import { describe, expect, it } from "vitest";
import type { SeededBillRef } from "./bill-ref";
import {
  billContentsWithBillSlug,
  createBillContents,
} from "./bill-contents-data";
import { billTranslationsWithBillSlug } from "./bill-translations-data";
import {
  billSessionSlugByBillSlug,
  bills,
  councilSessions,
  createBillsTags,
  createFactionStances,
  createInterviewConfig,
  tags,
} from "./data";
import {
  R8_1_SESSION,
  buildR8_1ItemKey,
  r8FirstSessionItems,
} from "./shinjuku-r8-1-inventory";
import { buildItemKey, r8SecondSessionItems } from "./shinjuku-r8-2-inventory";
import {
  R8_3_SESSION,
  buildR8_3ItemKey,
  r8ThirdSessionItems,
} from "./shinjuku-r8-3-inventory";
import {
  buildR8_4ItemKey,
  r8FourthSessionItems,
} from "./shinjuku-r8-4-inventory";

/** DB投入後に返ってくる { id, name, slug } を再現する */
const insertedBills: SeededBillRef[] = bills.map((b, i) => ({
  id: `bill-uuid-${i}`,
  name: b.name,
  slug: b.slug ?? null,
}));

const insertedTags = tags.map((t, i) => ({ id: `tag-uuid-${i}`, label: t.label }));

const billBySlug = (slug: string) => {
  const bill = insertedBills.find((b) => b.slug === slug);
  if (!bill) throw new Error(`missing ${slug}`);
  return bill;
};

/** 第1回定例会のうち解説を作成済みの全48件（Phase 2 パイロット5件、議員提出議案第1〜5号、予算関連議案11件、条例案 Group A・B・C の27件） */
const r8_1ItemsWithContent = r8FirstSessionItems.filter(
  (item) => item.hasPublishableContent
);

/** 第3回定例会のうち解説を作成済みの26件（区長提出議案22件、議員提出議案第11〜14号） */
const r8_3ItemsWithContent = r8ThirdSessionItems.filter(
  (item) => item.hasPublishableContent
);

/** 第3回定例会の区長提出議案22件（公開レビュー済み） */
const r8_3MayorItems = r8ThirdSessionItems.filter(
  (item) => item.itemType === "gian" || item.itemType === "nintei"
);

/**
 * 解説（bill_contents）をそろえた議案。
 * 第1回定例会の全48件（パイロット5件、議員提出議案第1〜5号、予算関連議案11件、条例案 Group A・B・C の27件）、第2回定例会の区長提出議案23件・議員提出議案4件の27件、
 * 第3回定例会の26件、第4回定例会の36件の全137件。並びは bills（data.ts）の登録順に合わせる。
 */
const BILL_SLUGS_WITH_CONTENT = [
  ...r8_1ItemsWithContent.map(buildR8_1ItemKey),
  ...r8SecondSessionItems.map(buildItemKey),
  ...r8_3ItemsWithContent.map(buildR8_3ItemKey),
  ...r8FourthSessionItems
    .filter((item) => item.hasPublishableContent)
    .map(buildR8_4ItemKey),
];

describe("bills seed", () => {
  it("R8-1の48件・R8-2の27件・R8-3の30件・R8-4の44件を公式インベントリから投入する", () => {
    expect(bills).toHaveLength(149);
    expect(bills.map((b) => b.slug)).toEqual([
      ...r8FirstSessionItems.map(buildR8_1ItemKey),
      ...r8SecondSessionItems.map(buildItemKey),
      ...r8ThirdSessionItems.map(buildR8_3ItemKey),
      ...r8FourthSessionItems.map(buildR8_4ItemKey),
    ]);
  });

  it("議案は slug で正しい会期に紐づく", () => {
    for (const item of r8FirstSessionItems) {
      expect(billSessionSlugByBillSlug[buildR8_1ItemKey(item)]).toBe(
        R8_1_SESSION.slug
      );
    }
    for (const item of r8SecondSessionItems) {
      expect(billSessionSlugByBillSlug[buildItemKey(item)]).toBe("r8-2");
    }
    for (const item of r8ThirdSessionItems) {
      expect(billSessionSlugByBillSlug[buildR8_3ItemKey(item)]).toBe(
        R8_3_SESSION.slug
      );
    }
  });

  it("4会期を新しい順に持ち、アクティブはR8-4だけ", () => {
    expect(councilSessions).toHaveLength(4);
    expect(councilSessions.map((session) => session.slug)).toEqual([
      "r8-4",
      "r8-3",
      "r8-2",
      "r8-1",
    ]);
    expect(
      councilSessions
        .filter((session) => session.is_active)
        .map((session) => session.slug)
    ).toEqual(["r8-4"]);
  });

  it(
    "全議案の会期紐付けがあり、R8-4の44件がフォールバックしない",
    () => {
      expect(new Set(bills.map((bill) => bill.slug)).size).toBe(149);
      for (const bill of bills) {
        expect(bill.slug).toBeTruthy();
        expect(
          Object.hasOwn(billSessionSlugByBillSlug, bill.slug ?? "")
        ).toBe(true);
      }
      expect(r8FourthSessionItems).toHaveLength(44);
      for (const item of r8FourthSessionItems) {
        expect(billSessionSlugByBillSlug[buildR8_4ItemKey(item)]).toBe("r8-4");
      }
    }
  );

  it("R8-4の公開42件に1タグ・3解説を付け、準備中2件には付けない。英訳は区長提出36件だけ", () => {
    const tagRows = createBillsTags(insertedBills, insertedTags);
    const contents = createBillContents(insertedBills);
    const published = r8FourthSessionItems.filter(
      (item) => item.hasPublishableContent
    );
    expect(published).toHaveLength(42);
    expect(r8FourthSessionItems.length - published.length).toBe(2);
    for (const item of r8FourthSessionItems) {
      const id = billBySlug(buildR8_4ItemKey(item)).id;
      expect(tagRows.filter((row) => row.bill_id === id)).toHaveLength(
        item.hasPublishableContent ? 1 : 0
      );
      expect(contents.filter((row) => row.bill_id === id)).toHaveLength(
        item.hasPublishableContent ? 3 : 0
      );
    }
    // 議員提出第15〜20号は会議録で日本語を改稿するまで英訳しない。
    expect(
      billTranslationsWithBillSlug
        .filter((row) => row.bill_slug.startsWith("shinjuku-2026-r4-"))
        .map((row) => row.bill_slug)
        .sort()
    ).toEqual(
      published
        .filter((item) => item.itemType === "gian")
        .map(buildR8_4ItemKey)
        .sort()
    );
  });

  it("件名が重複する承認案件も slug で一意に区別される", () => {
    const shonin = bills.filter((b) => b.name === "専決処分の承認について");
    expect(shonin).toHaveLength(3);
    expect(shonin.map((b) => b.bill_number).sort()).toEqual([
      "承認第1号",
      "承認第2号",
      "承認第3号",
    ]);
    expect(new Set(shonin.map((b) => b.slug)).size).toBe(3);
  });
});

describe("公開状態と解説の整合", () => {
  // 公開する137件すべてについて、3難易度の解説がそろうことを固定する。
  it("published の議案は必ず解説を持つ", () => {
    const slugsWithContent = new Set(
      billContentsWithBillSlug.map((c) => c.bill_slug)
    );

    const publishedWithoutContent = bills
      .filter((b) => b.publish_status === "published")
      .filter((b) => !slugsWithContent.has(b.slug ?? ""))
      .map((b) => b.slug);

    expect(publishedWithoutContent).toEqual([]);
  });

  it("全137件を published にし、R8-3の4件とR8-4の2件を coming_soon にする", () => {
    expect(
      bills
        .filter((b) => b.publish_status === "published")
        .map((b) => b.slug)
    ).toEqual(BILL_SLUGS_WITH_CONTENT);
    expect(
      bills
        .filter((b) => b.publish_status === "coming_soon")
        .map((b) => b.slug)
    ).toEqual([
      ...r8FirstSessionItems
        .filter((item) => !item.hasPublishableContent)
        .map(buildR8_1ItemKey),
      "shinjuku-2026-r3-doui-1",
      "shinjuku-2026-r3-shimon-1",
      "shinjuku-2026-r3-shimon-2",
      "shinjuku-2026-r3-shimon-3",
      "shinjuku-2026-r4-doui-2",
      "shinjuku-2026-r4-shimon-4",
    ]);
  });

  it("R8-1の解説を持つ全48件は公開レビュー済み（is_review_completed: true）", () => {
    const r8_1Slugs = new Set(r8_1ItemsWithContent.map(buildR8_1ItemKey));
    const r8_1Bills = bills.filter((b) => r8_1Slugs.has(b.slug ?? ""));

    expect(r8_1Bills).toHaveLength(48);
    for (const bill of r8_1Bills) {
      expect(bill.is_review_completed, bill.slug ?? "").toBe(true);
    }
  });

  it("R8-3の区長提出22件は公開レビュー済み（is_review_completed: true）", () => {
    const r8_3Slugs = new Set(r8_3MayorItems.map(buildR8_3ItemKey));
    const r8_3Bills = bills.filter((b) => r8_3Slugs.has(b.slug ?? ""));

    expect(r8_3Bills).toHaveLength(22);
    for (const bill of r8_3Bills) {
      expect(bill.is_review_completed, bill.slug ?? "").toBe(true);
    }
  });

  it("R8-3の議員提出議案第11〜14号は公開レビュー完了フラグを持つ（is_review_completed: true）", () => {
    const giinBills = bills.filter((b) =>
      /^shinjuku-2026-r3-giin-/.test(b.slug ?? "")
    );

    expect(giinBills.map((b) => b.slug)).toEqual([
      "shinjuku-2026-r3-giin-11",
      "shinjuku-2026-r3-giin-12",
      "shinjuku-2026-r3-giin-13",
      "shinjuku-2026-r3-giin-14",
    ]);
    for (const bill of giinBills) {
      expect(bill.publish_status, bill.slug ?? "").toBe("published");
      expect(bill.is_review_completed, bill.slug ?? "").toBe(true);
    }
  });

  it("published の全議案に easy / normal / hard の解説がそろう", () => {
    const levelsBySlug = new Map<string, Set<string>>();
    for (const content of billContentsWithBillSlug) {
      const levels = levelsBySlug.get(content.bill_slug) ?? new Set<string>();
      levels.add(content.difficulty_level);
      levelsBySlug.set(content.bill_slug, levels);
    }

    for (const bill of bills.filter((b) => b.publish_status === "published")) {
      expect(
        [...(levelsBySlug.get(bill.slug ?? "") ?? [])].sort(),
        bill.slug ?? "slug missing"
      ).toEqual(["easy", "hard", "normal"]);
    }
  });

  it("解説の対象議案はすべてインベントリに存在する", () => {
    const allSlugs = new Set(bills.map((b) => b.slug));
    for (const content of billContentsWithBillSlug) {
      expect(allSlugs.has(content.bill_slug)).toBe(true);
    }
  });
});

describe("createBillContents", () => {
  it("解説を slug で正しい議案に結び付ける", () => {
    const contents = createBillContents(insertedBills);
    expect(contents).toHaveLength(billContentsWithBillSlug.length);

    for (const [i, content] of contents.entries()) {
      expect(content.bill_id).toBe(billBySlug(billContentsWithBillSlug[i].bill_slug).id);
    }
  });

  it("入力順が変わっても解説は正しい議案に結び付く", () => {
    // 実装計画の受入条件「Normal/hard content joins to the intended bill
    // even when input order changes」に対応する。
    // 位置ベースで結び付けていると、並びを変えた瞬間に別の議案に付く。
    const reversed = [...insertedBills].reverse();
    const byOriginal = createBillContents(insertedBills);
    const byReversed = createBillContents(reversed);

    expect(byReversed).toEqual(byOriginal);
    for (const [i, content] of byReversed.entries()) {
      expect(content.bill_id).toBe(
        billBySlug(billContentsWithBillSlug[i].bill_slug).id
      );
    }
  });

  it("令和8年第1回定例会の48件、第2回定例会の27件、第3回定例会の26件、第4回定例会の36件すべてが解説を持つ", () => {
    // 第2回は区長提出議案23件（ステップ3の5件 + ステップ4パイロットの3件 +
    // ステップ4残り15件）と議員提出議案4件。第3回は第63〜80号議案と認定第1〜4号、
    // 議員提出議案第11〜14号。
    // 対象の全件と一致することを確かめる（取りこぼしと余剰の双方を検出する）。
    // 期待値は各会期のインベントリから導出する。
    // bills 全件と比べると、別会期の議案を seed に足した瞬間に無関係な理由で落ちる。
    expect([...new Set(billContentsWithBillSlug.map((c) => c.bill_slug))].sort()).toEqual(
      [...BILL_SLUGS_WITH_CONTENT].sort()
    );
  });

  it("解説を持つ議案はすべて normal と hard の2種をそろえる", () => {
    // 片方だけだと難易度切り替えで空表示になる。
    // easy の全件整備後も、従来の normal と hard は必ず残ることを押さえる。
    const byBill = new Map<string, Set<string>>();
    for (const c of billContentsWithBillSlug) {
      const levels = byBill.get(c.bill_slug) ?? new Set<string>();
      levels.add(c.difficulty_level);
      byBill.set(c.bill_slug, levels);
    }

    for (const [slug, levels] of byBill) {
      // easy を除くと必ず normal と hard の2種。
      // 「normal か hard が欠けている」と「未知の段が増えた」を同時に弾く。
      expect([...levels].filter((l) => l !== "easy").sort(), slug).toEqual([
        "hard",
        "normal",
      ]);
    }
  });

  it("(bill_slug, difficulty_level) の組に重複がない", () => {
    const keys = billContentsWithBillSlug.map(
      (c) => `${c.bill_slug}:${c.difficulty_level}`
    );
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("承認案件の解説は承認の slug に付く（件名が重複するため slug でのみ特定できる）", () => {
    const shoninContents = billContentsWithBillSlug.filter((c) =>
      c.bill_slug.startsWith("shinjuku-2026-r2-shonin-")
    );
    expect(
      shoninContents.map((c) => [c.bill_slug, c.difficulty_level])
    ).toEqual([
      ["shinjuku-2026-r2-shonin-2", "easy"],
      ["shinjuku-2026-r2-shonin-2", "normal"],
      ["shinjuku-2026-r2-shonin-2", "hard"],
      ["shinjuku-2026-r2-shonin-3", "easy"],
      ["shinjuku-2026-r2-shonin-3", "normal"],
      ["shinjuku-2026-r2-shonin-3", "hard"],
    ]);
  });

  it("対象議案が投入されていなければ例外を投げる（黙って取り違えない）", () => {
    expect(() => createBillContents([])).toThrow(/Bill not found for slug/);
  });
});

describe("createBillsTags", () => {
  it("タグを slug で正しい議案に結び付ける", () => {
    const billsTags = createBillsTags(insertedBills, insertedTags);
    const labelOf = (id: string) =>
      insertedTags.find((t) => t.id === id)?.label;

    const mapped = Object.fromEntries(
      billsTags.map((bt) => [
        insertedBills.find((b) => b.id === bt.bill_id)?.slug,
        labelOf(bt.tag_id),
      ])
    );

    expect(mapped).toEqual({
      "shinjuku-2026-r4-giin-15": "子育て・教育",
      "shinjuku-2026-r4-giin-16": "子育て・教育",
      "shinjuku-2026-r4-giin-17": "くらし・行財政",
      "shinjuku-2026-r4-giin-18": "くらし・行財政",
      "shinjuku-2026-r4-giin-19": "くらし・行財政",
      "shinjuku-2026-r4-giin-20": "子育て・教育",
      "shinjuku-2026-r2-gian-53": "まちづくり・環境",
      "shinjuku-2026-r2-gian-42": "くらし・行財政",
      "shinjuku-2026-r2-gian-49": "多文化共生・手続き",
      "shinjuku-2026-r2-gian-51": "子育て・教育",
      "shinjuku-2026-r2-gian-58": "文化・生涯学習",
      "shinjuku-2026-r2-gian-43": "くらし・行財政",
      "shinjuku-2026-r2-gian-44": "くらし・行財政",
      "shinjuku-2026-r2-shonin-2": "くらし・行財政",
      "shinjuku-2026-r2-shonin-3": "くらし・行財政",
      "shinjuku-2026-r2-gian-45": "多文化共生・手続き",
      "shinjuku-2026-r2-gian-46": "くらし・行財政",
      "shinjuku-2026-r2-gian-47": "くらし・行財政",
      "shinjuku-2026-r2-gian-48": "くらし・行財政",
      "shinjuku-2026-r2-gian-50": "子育て・教育",
      "shinjuku-2026-r2-gian-52": "くらし・行財政",
      "shinjuku-2026-r2-gian-54": "まちづくり・環境",
      "shinjuku-2026-r2-gian-55": "子育て・教育",
      "shinjuku-2026-r2-gian-56": "子育て・教育",
      "shinjuku-2026-r2-gian-57": "文化・生涯学習",
      "shinjuku-2026-r2-gian-59": "くらし・行財政",
      "shinjuku-2026-r2-gian-60": "くらし・行財政",
      "shinjuku-2026-r2-gian-61": "まちづくり・環境",
      "shinjuku-2026-r2-gian-62": "文化・生涯学習",
      "shinjuku-2026-r3-gian-63": "くらし・行財政",
      "shinjuku-2026-r3-gian-64": "くらし・行財政",
      "shinjuku-2026-r3-gian-65": "くらし・行財政",
      "shinjuku-2026-r3-gian-66": "くらし・行財政",
      "shinjuku-2026-r3-nintei-1": "くらし・行財政",
      "shinjuku-2026-r3-nintei-2": "くらし・行財政",
      "shinjuku-2026-r3-nintei-3": "くらし・行財政",
      "shinjuku-2026-r3-nintei-4": "くらし・行財政",
      "shinjuku-2026-r3-gian-67": "くらし・行財政",
      "shinjuku-2026-r3-gian-68": "多文化共生・手続き",
      "shinjuku-2026-r3-gian-69": "子育て・教育",
      "shinjuku-2026-r3-gian-70": "子育て・教育",
      "shinjuku-2026-r3-gian-71": "まちづくり・環境",
      "shinjuku-2026-r3-gian-72": "子育て・教育",
      "shinjuku-2026-r3-gian-73": "まちづくり・環境",
      "shinjuku-2026-r3-gian-74": "まちづくり・環境",
      "shinjuku-2026-r3-gian-75": "まちづくり・環境",
      "shinjuku-2026-r3-gian-76": "まちづくり・環境",
      "shinjuku-2026-r3-gian-77": "くらし・行財政",
      "shinjuku-2026-r3-gian-78": "くらし・行財政",
      "shinjuku-2026-r3-gian-79": "くらし・行財政",
      "shinjuku-2026-r3-gian-80": "くらし・行財政",
      "shinjuku-2026-r4-gian-81": "くらし・行財政",
      "shinjuku-2026-r4-gian-82": "くらし・行財政",
      "shinjuku-2026-r4-gian-83": "子育て・教育",
      "shinjuku-2026-r4-gian-84": "まちづくり・環境",
      "shinjuku-2026-r4-gian-85": "子育て・教育",
      "shinjuku-2026-r4-gian-86": "くらし・行財政",
      "shinjuku-2026-r4-gian-87": "くらし・行財政",
      "shinjuku-2026-r4-gian-88": "くらし・行財政",
      "shinjuku-2026-r4-gian-89": "くらし・行財政",
      "shinjuku-2026-r4-gian-90": "くらし・行財政",
      "shinjuku-2026-r4-gian-91": "くらし・行財政",
      "shinjuku-2026-r4-gian-92": "くらし・行財政",
      "shinjuku-2026-r4-gian-93": "くらし・行財政",
      "shinjuku-2026-r4-gian-94": "くらし・行財政",
      "shinjuku-2026-r4-gian-95": "くらし・行財政",
      "shinjuku-2026-r4-gian-96": "くらし・行財政",
      "shinjuku-2026-r4-gian-97": "くらし・行財政",
      "shinjuku-2026-r4-gian-98": "子育て・教育",
      "shinjuku-2026-r4-gian-99": "文化・生涯学習",
      "shinjuku-2026-r4-gian-100": "くらし・行財政",
      "shinjuku-2026-r4-gian-101": "くらし・行財政",
      "shinjuku-2026-r4-gian-102": "くらし・行財政",
      "shinjuku-2026-r4-gian-103": "くらし・行財政",
      "shinjuku-2026-r4-gian-104": "くらし・行財政",
      "shinjuku-2026-r4-gian-105": "くらし・行財政",
      "shinjuku-2026-r4-gian-106": "くらし・行財政",
      "shinjuku-2026-r4-gian-107": "くらし・行財政",
      "shinjuku-2026-r4-gian-108": "くらし・行財政",
      "shinjuku-2026-r4-gian-109": "くらし・行財政",
      "shinjuku-2026-r4-gian-110": "くらし・行財政",
      "shinjuku-2026-r4-gian-111": "くらし・行財政",
      "shinjuku-2026-r4-gian-112": "くらし・行財政",
      "shinjuku-2026-r4-gian-113": "くらし・行財政",
      "shinjuku-2026-r4-gian-114": "子育て・教育",
      "shinjuku-2026-r4-gian-115": "子育て・教育",
      "shinjuku-2026-r4-gian-116": "子育て・教育",
    });
  });

  it("タグ未設定の議案には bills_tags を作らない", () => {
    // タグ表に無い議案に関連付けが作られないことを、明示的な入力で確かめる。
    const unmapped: SeededBillRef = {
      id: "00000000-0000-0000-0000-0000000000ff",
      name: "タグ表に無い議案",
      slug: "not-in-tag-map",
    };
    const billsTags = createBillsTags([...insertedBills, unmapped], insertedTags);

    expect(billsTags.some((bt) => bt.bill_id === unmapped.id)).toBe(false);
    // R8-2の区長提出議案23件 + R8-3の区長提出議案22件 + R8-4の公開42件。
    expect(billsTags).toHaveLength(87);
  });
});

describe("createFactionStances", () => {
  const insertedFactions = [
    "jimin-sansei",
    "komei",
    "kyosan",
    "shinjuku-mirai",
    "rikken",
    "ishin",
    "genekisedai",
    "inochi",
    "rikken-forum",
    "update",
  ].map((name) => ({ id: `${name}-uuid`, name }));

  it("議案には slug で結び付き、配列の並び順に依存しない", () => {
    // 以前 createFactionStances は insertedBills[index] による位置ベース割り当てで、
    // 議案が増えた時点で無関係な議案へ見解が付く不具合があった。
    const stances = createFactionStances(
      [...insertedBills].reverse(),
      insertedFactions
    );
    const against = stances.filter((stance) => stance.type === "against");
    expect(against).toContainEqual(
      expect.objectContaining({
        bill_id: billBySlug("shinjuku-2026-r1-gian-1").id,
        faction_id: "kyosan-uuid",
      })
    );
    expect(against).toContainEqual(
      expect.objectContaining({
        bill_id: billBySlug("shinjuku-2026-r1-gian-1").id,
        faction_id: "inochi-uuid",
      })
    );
    expect(against).toContainEqual(
      expect.objectContaining({
        bill_id: billBySlug("shinjuku-2026-r2-gian-54").id,
        faction_id: "kyosan-uuid",
      })
    );
    // R8-1: 48件×8会派=384件 + R8-2: 27件×8会派=216件
    // + R8-3: 区長提出22件＋議員提出4件、26件×9会派=234件
    expect(stances).toHaveLength(384 + 216 + 234 + 378);
    const r84Ids = new Set(
      r8FourthSessionItems.map((item) => billBySlug(buildR8_4ItemKey(item)).id)
    );
    expect(stances.filter((row) => r84Ids.has(row.bill_id))).toHaveLength(378);
  });

  it("採決後に結成された会派には賛否を付けない（アップデート新宿は R8-3 から）", () => {
    const stances = createFactionStances(insertedBills, insertedFactions);
    const updateBillSlugs = stances
      .filter((s) => s.faction_id === "update-uuid")
      .map(
        (s) => insertedBills.find((bill) => bill.id === s.bill_id)?.slug ?? ""
      );

    expect(updateBillSlugs).toHaveLength(26);
    for (const slug of updateBillSlugs) {
      expect(slug).toMatch(/^shinjuku-2026-r3-/);
    }
  });
});

describe("createInterviewConfig", () => {
  it("knowledge_source の対象である第53号議案に結び付く", () => {
    const config = createInterviewConfig(insertedBills);
    expect(config?.bill_id).toBe(billBySlug("shinjuku-2026-r2-gian-53").id);
  });

  it("対象議案が無ければ例外を投げる（黙って設定を省略しない）", () => {
    expect(() => createInterviewConfig([])).toThrow(/Bill not found for slug/);
  });
});
