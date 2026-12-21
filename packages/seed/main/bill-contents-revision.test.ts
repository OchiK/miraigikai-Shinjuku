import { validateVoteText, VOTE_ABSENCE, voteText, unknownSection, statusSection } from "./r8-4-vote-text";
import { billContentsR8_4 } from "./bill-contents-r8-4-data";
import {
  buildR8_4ItemKey,
  r8FourthSessionItems,
  R8_4_SUBMISSIONS_URL,
  R8_4_COUNCIL_SESSION_URL,
  R8_4_DECISIONS_URL,
} from "./shinjuku-r8-4-inventory";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse/sync";
import { describe, expect, it } from "vitest";
import { billContentsWithBillSlug } from "./bill-contents-data";
import { validateMayorVoteText } from "./r8-3-vote-text";
import { r8_3BillVotes } from "./shinjuku-faction-stances";
import {
  R8_1_COUNCIL_RESULTS_PDF,
  R8_1_COUNCIL_SESSION_URL,
  R8_1_DECISIONS_URL,
  buildR8_1ItemKey,
  r8FirstSessionItems,
} from "./shinjuku-r8-1-inventory";
import { buildItemKey, r8SecondSessionItems } from "./shinjuku-r8-2-inventory";
import {
  R8_3_COUNCIL_RESULTS_PDF,
  R8_3_COUNCIL_SESSION_URL,
  R8_3_DECISIONS_URL,
  R8_3_SUBMISSIONS_URL,
  buildR8_3ItemKey,
  r8ThirdSessionItems,
  r8_3GiinKey,
} from "./shinjuku-r8-3-inventory";

/**
 * 解説の内容ハッシュを固定する。
 *
 * 主張台帳の `reviewed_content_sha256` は、どの本文に対して出典突合を行ったかを指す。
 * このテストは台帳を直接読み、本文から計算したハッシュと比較する。
 * 本文または台帳の一方だけを書き換えると失敗する。
 *
 * 実装計画の「Later content edits must invalidate review status」に対応する。
 *
 * 本文を意図して変更したときは、
 *   1. 変更後の本文を一次資料と突合し直す
 *   2. 台帳の該当行と `reviewed_content_sha256` を更新する
 * の順で対応すること。ハッシュだけ書き換えてはならない。
 *
 * 台帳はステップごとに分かれている。すべてを読み、突合済みの全変種を対象とする。
 */
function ledgerPath(relative: string): string {
  return fileURLToPath(new URL(relative, import.meta.url));
}

/** ステップ3の5件（最終稿）の台帳。 */
const STEP3_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20260917_1200_final-content-ledger-r8-2.csv"
);

/** ステップ4パイロット3件の台帳。 */
const STEP4_PILOT_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20260917_1500_claim-ledger-step4-pilot.csv"
);

/** ステップ4残り15件の台帳（構造の不変条件をここで固定している）。 */
const STEP4_REST_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20260917_2000_claim-ledger-step4-rest.csv"
);

/** normal / hard 版の突合記録。 */
const NORMAL_CLAIM_LEDGER_PATHS = [
  STEP3_CLAIM_LEDGER_PATH,
  STEP4_PILOT_CLAIM_LEDGER_PATH,
  STEP4_REST_CLAIM_LEDGER_PATH,
];

/** やさしい日本語版（easy）の突合記録。 */
const EASY_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20260918_0930_claim-ledger-phase2-easy.csv"
);

/** 議員提出議案4件（第7〜10号）の easy / normal / hard 版の突合記録。 */
const GIIN_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20260925_2000_claim-ledger-giin-r8-2.csv"
);

/** 令和8年第3回定例会の22件（第63〜80号議案、認定第1〜4号）の easy / normal / hard 版の突合記録。 */
const R8_3_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20260930_0910_claim-ledger-r8-3.csv"
);

/** 令和8年第3回定例会の議員提出議案第11〜14号（条例案2件・意見書2件）の easy / normal / hard 版の突合記録。 */
const R8_3_GIIN_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20261021_1241_claim-ledger-r8-3-giin.csv"
);

/** 令和8年第1回定例会のパイロット5件（第1・5・20・31号議案、議員提出議案第6号）の easy / normal / hard 版の突合記録。 */
const R8_1_PILOT_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20261003_1330_claim-ledger-r8-1-pilot.csv"
);

/** 令和8年第1回定例会の議員提出議案第1〜5号（否決された条例案5件）の easy / normal / hard 版の突合記録。 */
const R8_1_GIIN_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20261003_1600_claim-ledger-r8-1-giin.csv"
);

/** 令和8年第1回定例会の予算関連議案11件（第2・3・4・6・7・8・9・37・38・39・40号議案）の easy / normal / hard 版の突合記録。 */
const R8_1_BUDGET_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20261003_2100_claim-ledger-r8-1-budgets.csv"
);

/** 令和8年第1回定例会の条例案 Group A 10件（第10〜19号議案）の easy / normal / hard 版の突合記録。 */
const R8_1_ORDINANCES_A_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20261004_0630_claim-ledger-r8-1-ordinances-group-a.csv"
);

/** 令和8年第1回定例会の条例案 Group B 10件（第21〜30号議案）の easy / normal / hard 版の突合記録。 */
const R8_1_ORDINANCES_B_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20261004_1115_claim-ledger-r8-1-ordinances-group-b.csv"
);

/** 令和8年第1回定例会の条例案 Group C 7件（第32〜36号議案・承認第1号・第41号議案）の easy / normal / hard 版の突合記録。 */
const R8_1_ORDINANCES_C_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20261004_1300_claim-ledger-r8-1-ordinances-group-c.csv"
);

const R8_4_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20261202_1500_claim-ledger-r8-4.csv"
);

const R8_4_GIIN_CLAIM_LEDGER_PATH = ledgerPath("../../../docs/verification/20261221_1800_claim-ledger-r8-4-giin.csv");

const CLAIM_LEDGER_PATHS = [
  R8_4_GIIN_CLAIM_LEDGER_PATH,
  R8_4_CLAIM_LEDGER_PATH,
  ...NORMAL_CLAIM_LEDGER_PATHS,
  EASY_CLAIM_LEDGER_PATH,
  GIIN_CLAIM_LEDGER_PATH,
  R8_3_CLAIM_LEDGER_PATH,
  R8_3_GIIN_CLAIM_LEDGER_PATH,
  R8_1_PILOT_CLAIM_LEDGER_PATH,
  R8_1_GIIN_CLAIM_LEDGER_PATH,
  R8_1_BUDGET_CLAIM_LEDGER_PATH,
  R8_1_ORDINANCES_A_CLAIM_LEDGER_PATH,
  R8_1_ORDINANCES_B_CLAIM_LEDGER_PATH,
  R8_1_ORDINANCES_C_CLAIM_LEDGER_PATH,
];

const ORIGINAL_CLAIM_LEDGER_PATH = ledgerPath(
  "../../../docs/verification/20260917_1000_claim-ledger-r8-2.csv"
);

/** 台帳CSVを読む。BOM付きUTF-8なので bom: true を外してはならない。 */
function readLedger(path: string): Record<string, string>[] {
  return parse(readFileSync(path, "utf8"), {
    bom: true,
    columns: true,
    skip_empty_lines: true,
  }) as Record<string, string>[];
}

type ClaimLedgerRow = {
  item_key: string;
  difficulty: string;
  reviewed_content_sha256: string;
};

function reviewedContentHashesFromLedger(): Record<string, string> {
  const hashes: Record<string, string> = {};

  for (const ledgerPath of CLAIM_LEDGER_PATHS) {
    const rows = readLedger(ledgerPath) as unknown as ClaimLedgerRow[];

    for (const row of rows) {
      const key = `${row.item_key}:${row.difficulty}`;
      const previous = hashes[key];

      if (previous !== undefined && previous !== row.reviewed_content_sha256) {
        throw new Error(`台帳内で内容ハッシュが一致しません: ${key}`);
      }
      hashes[key] = row.reviewed_content_sha256;
    }
  }

  return hashes;
}

function contentSha256(c: {
  title: string;
  summary: string;
  content: string;
}): string {
  return createHash("sha256")
    .update(`${c.title}\n${c.summary}\n${c.content}`, "utf8")
    .digest("hex");
}

describe("R8-4議員提出議案の台帳", () => {
  const pins: Record<string, string> = {
    "https://www.city.shinjuku.lg.jp/content/000473494.pdf": "b47a07034e2419c5c20bb1c1b86a3fc7e716564fec3c26d2fa6dac4e82a25a19",
    // Filled from the archived bytes; never use SES/SES2 for these new claims.
    "https://www.city.shinjuku.lg.jp/kusei/gikai01_00123620210909_00010.html": "be13a80da627976ea01948d6fc1b4a2caa32ea1052c0c5a1d8cc61626f95f0c8",
    "https://www.city.shinjuku.lg.jp/content/000473047.pdf": "e8ec976c7da6f26363d46c160ee30427241319a769029780ac3028e462fed14d",
    "https://www.city.shinjuku.lg.jp/content/000473048.pdf": "06de06a63de1404792bf90de57da924015715c1ededfb5039b5c2f14cb30f9ff",
    "https://www.city.shinjuku.lg.jp/content/000473049.pdf": "1edba72d9da670833bb2800f115a83dde94829472844a627be4c2fdb23e4c954",
  };
  it("18変種をBOM/CRLF・全文章・固定出典・本文ハッシュで結ぶ", () => {
    const bytes=readFileSync(R8_4_GIIN_CLAIM_LEDGER_PATH);
    expect([...bytes.subarray(0,3)]).toEqual([239,187,191]);
    expect(bytes.toString().replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    const rows=readLedger(R8_4_GIIN_CLAIM_LEDGER_PATH);
    const contents=billContentsWithBillSlug.filter(c=>c.bill_slug.startsWith("shinjuku-2026-r4-giin-"));
    expect(contents).toHaveLength(18);
    expect(new Set(rows.map(r=>r.claim_id)).size).toBe(rows.length);
    for(const c of contents){
      const matched=rows.filter(r=>r.item_key===c.bill_slug&&r.difficulty===c.difficulty_level);
      expect(matched.length).toBeGreaterThan(0);
      for(const row of matched){
        expect(row.reviewed_content_sha256).toBe(contentSha256(c));
        expect(row.source_sha256).toBe(pins[row.source_url]);
        expect(["supported","needs_source"]).toContain(row.verdict);
        if(row.verdict==="needs_source")expect(row.page_or_section).toBe("出典に記載がない事項");
      }
      for(const field of ["title","summary","content"] as const){
        const expected=c[field].replace(/\s/g, "");
        expect(matched.filter(r=>r.content_field===field).every(r=>expected.includes(r.final_claim.replace(/\s/g, "")))).toBe(true);
      }
    }
    expect(validateVoteText(contents)).toEqual([]);
  });
});

describe("解説の内容ハッシュ", () => {
  it("台帳が突合した本文から変わっていない", () => {
    const reviewedContentSha256 = reviewedContentHashesFromLedger();
    const actual = Object.fromEntries(
      billContentsWithBillSlug
        .filter(
          (c) =>
            `${c.bill_slug}:${c.difficulty_level}` in reviewedContentSha256
        )
        .map((c) => [`${c.bill_slug}:${c.difficulty_level}`, contentSha256(c)])
    );

    expect(actual).toEqual(reviewedContentSha256);
  });

  it("第4回36件を含む全411変種（第1回のパイロット5件・議員提出議案5件・予算関連議案11件・条例案27件、第2回の区長提出23件・議員提出4件、第3回の区長提出22件・議員提出4件の各3段）すべてがハッシュ固定されている", () => {
    // 台帳に載っている変種だけを突き合わせると、
    // 「台帳に行を書かずに解説だけ足す」と全テストが通ってしまう。
    // 対象外の集合を明示的に固定し、新しい解説が黙って素通りしないようにする。
    //
    const pinned = reviewedContentHashesFromLedger();
    const unpinned = billContentsWithBillSlug
      .map((c) => `${c.bill_slug}:${c.difficulty_level}`)
      .filter((key) => !(key in pinned))
      .sort();

    expect(unpinned).toEqual([]);
    expect(Object.keys(pinned)).toHaveLength(429);
  });

  it("台帳に載っている変種はすべて実在する", () => {
    // 逆向き。台帳にあって本文に無い行（案件の削除・改名）を検出する。
    const pinned = reviewedContentHashesFromLedger();
    const present = new Set(
      billContentsWithBillSlug.map((c) => `${c.bill_slug}:${c.difficulty_level}`)
    );

    for (const key of Object.keys(pinned)) {
      expect(present.has(key), key).toBe(true);
    }
  });
});

describe("主張台帳の監査証跡", () => {
  it("改訂前台帳の全行に出典・ハッシュ・位置・証拠がある", () => {
    const rows = readLedger(ORIGINAL_CLAIM_LEDGER_PATH);

    const incomplete = rows
      .filter(
        (row) =>
          !row.source_url ||
          !row.source_sha256 ||
          !row.page_or_section ||
          !row.evidence_excerpt
      )
      .map((row) => row.claim_id);

    expect(incomplete).toEqual([]);
  });

  it("最終稿台帳の全行に有効な本文ハッシュがある", () => {
    const invalid: string[] = [];

    for (const ledgerPath of CLAIM_LEDGER_PATHS) {
      const rows = readLedger(ledgerPath);
      for (const row of rows) {
        if (!/^[0-9a-f]{64}$/.test(row.reviewed_content_sha256 ?? "")) {
          invalid.push(row.claim_id);
        }
      }
    }

    expect(invalid).toEqual([]);
  });
});

describe("ステップ4残り15件の主張台帳の構造", () => {
  // ハッシュは台帳の1列を書き換えるだけで通ってしまう。
  // 台帳そのものの不変条件を別に固定し、ハッシュとは独立した歯止めを置く。
  const rows = readLedger(STEP4_REST_CLAIM_LEDGER_PATH);

  it("判定は supported か needs_source のいずれかである", () => {
    // 未解決の contradicted / unsupported を公開可能な本文に残さないための番人。
    // 綴り間違いも弾く。
    const verdicts = [...new Set(rows.map((r) => r.verdict))].sort();
    expect(verdicts).toEqual(["needs_source", "supported"]);
  });

  it("claim_id が一意である", () => {
    const ids = rows.map((r) => r.claim_id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("主張・出典・引用がいずれも空でない", () => {
    const incomplete = rows
      .filter(
        (r) => !r.final_claim || !r.source_url || !r.evidence_excerpt || !r.page_or_section
      )
      .map((r) => r.claim_id);

    expect(incomplete).toEqual([]);
  });

  it("item_key がインベントリの安定識別子と一致する", () => {
    const known = new Set(r8SecondSessionItems.map(buildItemKey));
    const unknown = [...new Set(rows.map((r) => r.item_key))].filter(
      (key) => !known.has(key)
    );

    expect(unknown).toEqual([]);
  });

  it("各変種が title / summary / content すべての行を持つ", () => {
    // 内容ハッシュは title + summary + content を対象にしている。
    // 台帳が content しか押さえていないと、要約だけが出典と食い違っても
    // 誰も気付けない（実際にこの穴で第60号議案の要約に誤りが入った）。
    // 被覆範囲をハッシュの対象と揃える。
    const byVariant = new Map<string, Set<string>>();
    for (const row of rows) {
      const key = `${row.item_key}:${row.difficulty}`;
      const fields = byVariant.get(key) ?? new Set<string>();
      fields.add(row.content_field);
      byVariant.set(key, fields);
    }

    const incomplete = [...byVariant.entries()]
      .filter(([, fields]) =>
        ["title", "summary", "content"].some((f) => !fields.has(f))
      )
      .map(([key]) => key)
      .sort();

    expect(incomplete).toEqual([]);
    expect(byVariant.size).toBe(30);
  });

  it("本文に出てくる出典URLはすべて台帳に載っている", () => {
    // ハッシュとは独立した歯止め。
    // 本文に別の出典を足して台帳を更新し忘れると落ちる。
    const ledgerUrls = new Set(rows.map((r) => r.source_url));
    const itemKeys = new Set(rows.map((r) => r.item_key));
    const missing = new Set<string>();

    for (const content of billContentsWithBillSlug) {
      if (!itemKeys.has(content.bill_slug)) continue;
      const text = `${content.title}\n${content.summary}\n${content.content}`;
      for (const url of text.match(/https?:\/\/[^\s|)]+/g) ?? []) {
        if (!ledgerUrls.has(url)) missing.add(url);
      }
    }

    expect([...missing].sort()).toEqual([]);
  });
});

describe("やさしい日本語版の主張台帳の構造", () => {
  // easy 版は normal 版と同じ一次資料の同じ箇所を言い換えたものであり、
  // 出典・頁・引用は突合済みの normal 版の行を引き継いでいる。
  // 「言い換えたつもりで数字が変わった」を台帳側からも押さえる。
  const rows = readLedger(EASY_CLAIM_LEDGER_PATH);

  it("すべての行が easy 版を指している", () => {
    expect([...new Set(rows.map((r) => r.difficulty))]).toEqual(["easy"]);
  });

  it("判定はすべて supported である", () => {
    // easy 版は突合済みの normal 版を言い換えたものなので、
    // 出典が付かない主張（needs_source）が残っていてはならない。
    const verdicts = [...new Set(rows.map((r) => r.verdict))].sort();
    expect(verdicts).toEqual(["supported"]);
  });

  it("claim_id が一意である", () => {
    const ids = rows.map((r) => r.claim_id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("主張・出典・引用がいずれも空でない", () => {
    const incomplete = rows
      .filter(
        (r) =>
          !r.final_claim ||
          !r.source_url ||
          !r.evidence_excerpt ||
          !r.page_or_section
      )
      .map((r) => r.claim_id);

    expect(incomplete).toEqual([]);
  });

  it("item_key がインベントリの安定識別子と一致する", () => {
    const known = new Set(r8SecondSessionItems.map(buildItemKey));
    const unknown = [...new Set(rows.map((r) => r.item_key))].filter(
      (key) => !known.has(key)
    );

    expect(unknown).toEqual([]);
  });

  it("各変種が title / summary / content すべての行を持つ", () => {
    const byVariant = new Map<string, Set<string>>();
    for (const row of rows) {
      const key = `${row.item_key}:${row.difficulty}`;
      const fields = byVariant.get(key) ?? new Set<string>();
      fields.add(row.content_field);
      byVariant.set(key, fields);
    }

    const incomplete = [...byVariant.entries()]
      .filter(([, fields]) =>
        ["title", "summary", "content"].some((f) => !fields.has(f))
      )
      .map(([key]) => key)
      .sort();

    expect(incomplete).toEqual([]);
    expect(byVariant.size).toBe(23);
  });

  it("出典とハッシュが同じ議案の normal 版台帳と整合する", () => {
    // easy 版の出典は normal 版から引き継ぐ。normal 側に無いURLが
    // 紛れ込んでいたら、言い換え元と違う資料を見たということになる。
    const normalUrls = new Set<string>();
    for (const path of NORMAL_CLAIM_LEDGER_PATHS) {
      for (const row of readLedger(path)) {
        normalUrls.add(row.source_url);
      }
    }

    const unknown = [...new Set(rows.map((r) => r.source_url))]
      .filter((url) => !normalUrls.has(url))
      .sort();

    expect(unknown).toEqual([]);
  });

  it("本文に出てくる出典URLはすべて台帳に載っている", () => {
    const ledgerUrls = new Set(rows.map((r) => r.source_url));
    const itemKeys = new Set(rows.map((r) => r.item_key));
    const missing = new Set<string>();

    for (const content of billContentsWithBillSlug) {
      if (content.difficulty_level !== "easy") continue;
      if (!itemKeys.has(content.bill_slug)) continue;
      const text = `${content.title}\n${content.summary}\n${content.content}`;
      for (const url of text.match(/https?:\/\/[^\s|)]+/g) ?? []) {
        if (!ledgerUrls.has(url)) missing.add(url);
      }
    }

    expect([...missing].sort()).toEqual([]);
  });
});

describe("議員提出議案4件の主張台帳の構造", () => {
  // 区の概要資料が無い議員提出議案は、会議録の発言と議会公式の資料を出典にする。
  // 賛否の理由は発言者の言葉として書いており、出典の付かない主張を残さない。
  const rows = readLedger(GIIN_CLAIM_LEDGER_PATH);
  const giinKeys = new Set(
    r8SecondSessionItems.filter((i) => i.itemType === "giin").map(buildItemKey)
  );

  it("議員提出議案だけを指している", () => {
    expect([...new Set(rows.map((r) => r.item_key))].sort()).toEqual(
      [...giinKeys].sort()
    );
  });

  it("判定はすべて supported である", () => {
    expect([...new Set(rows.map((r) => r.verdict))]).toEqual(["supported"]);
  });

  it("claim_id が一意である", () => {
    const ids = rows.map((r) => r.claim_id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("主張・出典・ハッシュ・位置・引用がいずれも空でない", () => {
    const incomplete = rows
      .filter(
        (r) =>
          !r.final_claim ||
          !r.source_url ||
          !/^[0-9a-f]{64}$/.test(r.source_sha256) ||
          !r.page_or_section ||
          !r.evidence_excerpt
      )
      .map((r) => r.claim_id);

    expect(incomplete).toEqual([]);
  });

  it("4件×3段の各変種が title / summary / content すべての行を持つ", () => {
    const byVariant = new Map<string, Set<string>>();
    for (const row of rows) {
      const key = `${row.item_key}:${row.difficulty}`;
      const fields = byVariant.get(key) ?? new Set<string>();
      fields.add(row.content_field);
      byVariant.set(key, fields);
    }

    const incomplete = [...byVariant.entries()]
      .filter(([, fields]) =>
        ["title", "summary", "content"].some((f) => !fields.has(f))
      )
      .map(([key]) => key);

    expect(incomplete).toEqual([]);
    expect(byVariant.size).toBe(12);
  });

  it("本文に出てくる出典URLはすべて台帳に載っている", () => {
    const ledgerUrls = new Set(rows.map((r) => r.source_url));
    const missing = new Set<string>();

    for (const content of billContentsWithBillSlug) {
      if (!giinKeys.has(content.bill_slug)) continue;
      const text = `${content.title}\n${content.summary}\n${content.content}`;
      for (const url of text.match(/https?:\/\/[^\s|)]+/g) ?? []) {
        if (!ledgerUrls.has(url)) missing.add(url);
      }
    }

    expect([...missing].sort()).toEqual([]);
  });
});

/** 台帳ツール（docs/verification/tools/r8_3/ledger_build.py）が needs_source 行に書く定型の注記。 */
const NO_SOURCE_NOTE =
  "（本件は解説本文が「一次資料に記載がない」と明示している箇所であり、事実主張ではない）";

describe("令和8年第3回定例会22件の主張台帳の構造", () => {
  // 審議状況は議決結果ページ（R8_3_DECISIONS_URL）を出典とする supported の行で持つ。
  // 会派賛否は審議結果PDFを出典とする。議決日・個人投票などの不記載は needs_source として、
  // 解説本文の「わからない こと」「出典に記載がない事項」と審議状況の注記にだけ置く。
  const rows = readLedger(R8_3_CLAIM_LEDGER_PATH);
  // 台帳は区長提出議案22件のもの。議員提出議案（第11・12号）と、議決結果ページにだけ
  // 載る同意・諮問は解説未作成で台帳に無い
  const r8_3MayorItems = r8ThirdSessionItems.filter(
    (i) => i.itemType === "gian" || i.itemType === "nintei"
  );
  const r8_3Keys = new Set(r8_3MayorItems.map(buildR8_3ItemKey));

  it("第3回定例会の22件すべてを指し、それ以外を指さない", () => {
    expect([...new Set(rows.map((r) => r.item_key))].sort()).toEqual(
      [...r8_3Keys].sort()
    );
  });

  it("判定は supported か needs_source のいずれかである", () => {
    // 未解決の contradicted / unsupported を公開する本文に残さないための番人。
    const verdicts = [...new Set(rows.map((r) => r.verdict))].sort();
    expect(verdicts).toEqual(["needs_source", "supported"]);
  });

  it("needs_source は「出典に記載がない事項」に限る", () => {
    // needs_source を事実主張の逃げ道にしない。
    // 一次資料に根拠がある主張は必ず supported として引用を持つ。
    const misplaced = rows
      .filter((r) => r.verdict === "needs_source")
      .filter((r) => r.page_or_section !== "出典に記載がない事項")
      .map((r) => r.claim_id);

    expect(misplaced).toEqual([]);
  });

  it("needs_source は定型の注記だけを持ち、supported は定型の注記を持たない", () => {
    // 見出し（page_or_section）の付け替えだけで事実主張を needs_source に
    // 逃がせないよう、引用欄の中身でも区別する。
    const bad = rows
      .filter((r) =>
        r.verdict === "needs_source"
          ? r.evidence_excerpt !== NO_SOURCE_NOTE
          : r.evidence_excerpt === NO_SOURCE_NOTE
      )
      .map((r) => r.claim_id);

    expect(bad).toEqual([]);
  });

  it("審議状況の行は各変種にちょうど1行あり、議決結果ページを出典とする supported である", () => {
    const decisionRows = rows.filter((r) => r.page_or_section === "審議状況");
    const counts = new Map<string, number>();
    for (const r of decisionRows) {
      const key = `${r.item_key}:${r.difficulty}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    expect(counts.size).toBe(66);
    expect([...counts.values()].every((n) => n === 1)).toBe(true);
    for (const r of decisionRows) {
      expect(r.verdict, r.claim_id).toBe("supported");
      expect(r.source_url, r.claim_id).toBe(R8_3_DECISIONS_URL);
      expect(r.evidence_excerpt, r.claim_id).not.toBe("");
    }
  });

  it("審議状況の行の引用は、インベントリの識別名と議決結果に一致する", () => {
    // 引用は議決結果ページの表1行（識別名 件名 議決結果）。インベントリの decision を
    // 変えずに台帳だけ書き換えた、またはその逆、をここで検出する。
    const byKey = new Map(r8_3MayorItems.map((i) => [buildR8_3ItemKey(i), i]));
    for (const r of rows.filter((row) => row.page_or_section === "審議状況")) {
      const item = byKey.get(r.item_key);
      if (!item) throw new Error(`インベントリに無い案件: ${r.item_key}`);
      expect(r.evidence_excerpt.startsWith(`${item.officialLabel} `)).toBe(
        true
      );
      expect(r.evidence_excerpt.endsWith(` ${item.decision}`)).toBe(true);
      expect(r.final_claim).toContain(`「${item.decision}」`);
    }
  });

  it("議決日・個人投票の不記載は各変種1行で、審議結果PDFを指す", () => {
    const absent = rows.filter(
      (r) =>
        r.final_claim ===
        "議決日と所属議員ごとの投票は、議決結果ページと「議案の概要と審議結果」のどちらにも載っていない"
    );
    expect(absent).toHaveLength(66);
    expect(
      new Set(absent.map((r) => `${r.item_key}:${r.difficulty}`)).size
    ).toBe(66);
    for (const r of absent) {
      expect(r.content_field, r.claim_id).toBe("content");
      expect(r.source_url, r.claim_id).toBe(R8_3_COUNCIL_RESULTS_PDF);
      expect(r.source_sha256, r.claim_id).toBe(
        "b6030ed23338eca4b037b4461f80e6b5834b0d927cd0fd8ea1b525b58e45e5ad"
      );
      expect(r.page_or_section, r.claim_id).toBe("出典に記載がない事項");
      expect(r.verdict, r.claim_id).toBe("needs_source");
      expect(r.evidence_excerpt, r.claim_id).toBe(NO_SOURCE_NOTE);
    }
  });

  it("各変種に賛否行が1行あり、b603 の記号が seed と一致する", () => {
    const voteRows = rows.filter((r) => r.page_or_section === "会派別の賛否");
    expect(voteRows).toHaveLength(66);
    expect(
      new Set(voteRows.map((r) => `${r.item_key}:${r.difficulty}`)).size
    ).toBe(66);
    for (const r of voteRows) {
      expect(r.verdict).toBe("supported");
      expect(r.source_url).toBe(R8_3_COUNCIL_RESULTS_PDF);
      expect(r.source_sha256).toBe(
        "b6030ed23338eca4b037b4461f80e6b5834b0d927cd0fd8ea1b525b58e45e5ad"
      );
      const marks = (r.evidence_excerpt.match(/[〇○×]/g) ?? [])
        .join("")
        .replaceAll("〇", "○");
      expect(marks).toBe(
        r8_3BillVotes.find((v) => v.billKey === r.item_key)?.marks
      );
      expect(r.evidence_excerpt.replace(/\s/g, "")).toMatch(/(?:可決|認定)$/);
      expect(r.evidence_excerpt.replace(/\s/g, "").length).toBeGreaterThan(12);
      expect(r.evidence_excerpt).not.toContain("…");
    }
  });

  it("採決時の名称を使う32変種に会派略称の根拠を1行ずつ持つ", () => {
    const legendRows = rows.filter(
      (r) => r.page_or_section === "会派略称（欄外）"
    );
    expect(legendRows).toHaveLength(32);
    for (const c of billContentsWithBillSlug.filter((c) =>
      r8_3Keys.has(c.bill_slug)
    )) {
      const opposed = r8_3BillVotes
        .find((v) => v.billKey === c.bill_slug)
        ?.marks.includes("×");
      const matching = legendRows.filter(
        (r) => r.item_key === c.bill_slug && r.difficulty === c.difficulty_level
      );
      expect(matching).toHaveLength(
        c.difficulty_level === "hard" || opposed ? 1 : 0
      );
    }
    for (const r of legendRows) {
      expect(r.verdict).toBe("supported");
      expect(r.source_url).toBe(R8_3_COUNCIL_RESULTS_PDF);
      expect(r.evidence_excerpt).toContain(
        "現役＝現役世代に優しい新宿・減税の会"
      );
    }
  });

  it("理由・討論・委員会審査の不記載を各変種1行で開示する", () => {
    const absent = rows.filter(
      (r) =>
        r.final_claim ===
        "各会派の賛否の理由・討論と委員会での審査の内容は確認できない"
    );
    expect(absent).toHaveLength(66);
    expect(
      new Set(absent.map((r) => `${r.item_key}:${r.difficulty}`)).size
    ).toBe(66);
    for (const r of absent) {
      expect(r.source_url).toBe(R8_3_COUNCIL_RESULTS_PDF);
      expect(r.page_or_section).toBe("出典に記載がない事項");
      expect(r.verdict).toBe("needs_source");
      expect(r.evidence_excerpt).toBe(NO_SOURCE_NOTE);
    }
  });

  it("本文66変種の実際の節が seed と一致し、不明事項と旧文言を検査する", () => {
    const contents = billContentsWithBillSlug.filter((c) =>
      r8_3Keys.has(c.bill_slug)
    );
    expect(contents).toHaveLength(66);
    expect(validateMayorVoteText(contents, r8_3BillVotes)).toEqual([]);
    for (const c of contents) {
      expect(c.content).not.toMatch(
        /賛成した 会派は|会派ごとの賛否は[、，].*(?:載っていません|記載がない)/
      );
      expect(c.content).not.toContain("新宿区議会立憲フォーラム");
      expect(c.content).not.toMatch(/現役世代に優しい新宿(?!・減税の会)/);
    }
    expect(
      rows.filter(
        (r) =>
          r.final_claim ===
          "議決日と会派ごとの賛否は議決結果ページに載っていない"
      )
    ).toEqual([]);
  });

  it("最終更新日の行が各変種にちょうど1行あり、議決結果ページの最終更新日を引く", () => {
    const updated = rows.filter((r) => r.page_or_section === "最終更新日");
    const counts = new Map<string, number>();
    for (const r of updated) {
      const key = `${r.item_key}:${r.difficulty}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
      expect(r.source_url).toBe(R8_3_DECISIONS_URL);
      expect(r.verdict).toBe("supported");
      expect(r.evidence_excerpt).toBe("最終更新日：2026年10月15日");
    }

    expect(counts.size).toBe(66);
    expect([...counts.values()].every((n) => n === 1)).toBe(true);
  });

  it("claim_id が一意である", () => {
    const ids = rows.map((r) => r.claim_id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("主張・出典・ハッシュ・位置・引用がいずれも空でない", () => {
    const incomplete = rows
      .filter(
        (r) =>
          !r.final_claim ||
          !r.source_url ||
          !/^[0-9a-f]{64}$/.test(r.source_sha256) ||
          !r.page_or_section ||
          !r.evidence_excerpt
      )
      .map((r) => r.claim_id);

    expect(incomplete).toEqual([]);
  });

  it("出典は第3回定例会の一次資料に限られ、URL ごとの sha256 は1つ", () => {
    // 案件をまたぐ引用（第64号議案が認定第1号の全文を引く等）は正当なので、
    // 案件単位ではなく会期の出典集合で縛る。
    const allowed = new Set<string>([
      R8_3_SUBMISSIONS_URL,
      R8_3_DECISIONS_URL,
      R8_3_COUNCIL_RESULTS_PDF,
      ...r8_3MayorItems.flatMap((i) =>
        [i.fullTextPdfUrl, i.overviewPdfUrl].filter(
          (url): url is string => url !== null
        )
      ),
    ]);
    const shaByUrl = new Map<string, Set<string>>();
    for (const r of rows) {
      const shas = shaByUrl.get(r.source_url) ?? new Set<string>();
      shas.add(r.source_sha256);
      shaByUrl.set(r.source_url, shas);
    }

    expect([...shaByUrl.keys()].filter((u) => !allowed.has(u))).toEqual([]);
    expect(
      [...shaByUrl.entries()].filter(([, shas]) => shas.size !== 1)
    ).toEqual([]);
  });

  it("議決済みの案件なので、審議状況は議決結果を述べ、議決前の記述を残さない", () => {
    // 議決結果は bills.status にも反映するが、解説本文の審議状況の節にも書く。
    // 議決日は議決結果ページに無いため、主張に議決日を書かない。
    const decided = /原案可決|認定されました|認定された/;
    const stale =
      /まだ 決まって いません|審議中です|議決結果は公表されて|認めるか どうかは まだ|2026年9月30日（水）の 時点で|話し合います|議決された場合/;
    const texts = billContentsWithBillSlug.filter((c) =>
      r8_3Keys.has(c.bill_slug)
    );
    const text = (c: (typeof texts)[number]) =>
      `${c.title}\n${c.summary}\n${c.content}`;

    expect(texts).toHaveLength(66);
    expect(
      texts.filter((c) => !decided.test(text(c))).map((c) => c.bill_slug)
    ).toEqual([]);
    expect(
      texts
        .filter((c) => stale.test(text(c)))
        .map((c) => `${c.bill_slug}:${c.difficulty_level}`)
    ).toEqual([]);
    expect(
      rows
        .filter((r) => /議決日は|に可決/.test(r.final_claim))
        .map((r) => r.claim_id)
    ).toEqual([]);
  });

  it("22件×3段の各変種が title / summary / content すべての行を持つ", () => {
    const byVariant = new Map<string, Set<string>>();
    for (const row of rows) {
      const key = `${row.item_key}:${row.difficulty}`;
      const fields = byVariant.get(key) ?? new Set<string>();
      fields.add(row.content_field);
      byVariant.set(key, fields);
    }

    const incomplete = [...byVariant.entries()]
      .filter(([, fields]) =>
        ["title", "summary", "content"].some((f) => !fields.has(f))
      )
      .map(([key]) => key)
      .sort();

    expect(incomplete).toEqual([]);
    expect(byVariant.size).toBe(66);
  });

  it("本文に出てくる出典URLはすべて台帳に載っている", () => {
    const ledgerUrls = new Set(rows.map((r) => r.source_url));
    const missing = new Set<string>();

    for (const content of billContentsWithBillSlug) {
      if (!r8_3Keys.has(content.bill_slug)) continue;
      const text = `${content.title}\n${content.summary}\n${content.content}`;
      for (const url of text.match(/https?:\/\/[^\s|)]+/g) ?? []) {
        if (!ledgerUrls.has(url)) missing.add(url);
      }
    }

    expect([...missing].sort()).toEqual([]);
  });
});

/** 台帳ツール（docs/verification/tools/r8_1/ledger_build.py）が needs_source 行に書く定型の注記。 */
const R8_1_NO_SOURCE_NOTE =
  "（本件は解説本文が「一次資料に記載がない」と明示している箇所であり、事実主張ではない）";

/** パイロット5件の出典URLと、取得時点の sha256（実装計画に記載の値）。 */
const R8_1_PILOT_SOURCE_SHA256: Record<string, string> = {
  "https://www.city.shinjuku.lg.jp/content/000448420.pdf":
    "5a93c8ea6e8da97a4e2db6fb8d05e3bf5de17f67220d3ad35986b68a7b3baa27",
  "https://www.city.shinjuku.lg.jp/content/000448415.pdf":
    "709aef207f70d219b4ba0b8a33be8f41a0b83ff74120ac9caa0dcf839156c385",
  "https://www.city.shinjuku.lg.jp/content/000447772.pdf":
    "aaa515b53e3932878681e1cd7227929fce5fc0e0b629fff5d11789ef0393c597",
  "https://www.city.shinjuku.lg.jp/content/000448436.pdf":
    "26dae45a5333cc5c50c88c6411ee1016da151a63bcb086ad412980ff79b94fa4",
  "https://www.city.shinjuku.lg.jp/content/000447774.pdf":
    "1dc3eaffcafb1b1c9e139e823182dc80dc0755624813ca87d8b274d15f5b6624",
  "https://www.city.shinjuku.lg.jp/content/000448447.pdf":
    "80fb21345b307f476abc29b7de3200ef659d23b703a72d6b6c3e9482207aaef5",
  "https://www.city.shinjuku.lg.jp/content/000452351.pdf":
    "556f694a353ce984c50c5ee13aac5722257336857c904668ccda9ffc2178051f",
  "https://www.city.shinjuku.lg.jp/content/000452334.pdf":
    "22ba4f49b18c96bd1fa26241606257c05477f38e25ac46d6f8e4f416a2cedbf2",
  // HTML は区が更新すると変わる。2026-10-03 に取得した時点の値。
  // 本会議の会議録（MinuteView）は発言ごとに別の URL で、sha256 は API が返す body の値。
  // 下の MINUTE_VIEW_URL で形式を、URL ごとの sha256 は1つであることを別に確かめる。
  [R8_1_DECISIONS_URL]:
    "7c2b6f68db1b433b860b35d176b4dd9211e78582ec9de718fcfefe68b22d896a",
  [R8_1_COUNCIL_SESSION_URL]:
    "869549fe3ba94ac28c6e8fd003d4ad71484501a78203fc7a885109aae4ab487c",
};

/** 議員提出議案第11〜14号の出典URLと、取得時点の sha256（2026-10-21。審議結果PDFだけ 2026-11-02 差し替え版で、2026-11-04 取得）。 */
const R8_3_GIIN_SOURCE_SHA256: Record<string, string> = {
  [R8_3_COUNCIL_RESULTS_PDF]:
    "b6030ed23338eca4b037b4461f80e6b5834b0d927cd0fd8ea1b525b58e45e5ad",
  "https://www.city.shinjuku.lg.jp/content/000468813.pdf":
    "9e09bf316e6bef455b861893625499c8cfdc40fd406972cf4a5f38776743524b",
  "https://www.city.shinjuku.lg.jp/content/000468814.pdf":
    "3d5d8d4c0b517cc8d41491f65b91c6b559b0b7f9e0194e5c17c3f3f4a6d7538a",
  // HTML は区が更新すると変わる。最終更新日 2026-10-19 のページを 2026-10-21 に取得した時点の値。
  [R8_3_COUNCIL_SESSION_URL]:
    "89aa878bba93fb76c241be14e8c0a641176e54e82a5bc21f0a480c3ec4140035",
  "https://www.city.shinjuku.lg.jp/kusei/file08_00001.html":
    "d9423d23641822ad325f74b772c2bc440b05b60003546bddcc5ab19becfbce07",
  "https://www.city.toshima.lg.jp/368/kuse/gikai/aramashi/2210120908.html":
    "b6b05e5326d36068be56d7ef44ca8b56527ae54f9e458e4d036ef8f6d97df5ea",
  "https://www.city.tokyo-nakano.lg.jp/kenko_hukushi/kourei/ninchisyo/ninchisyotoha.html":
    "ea5a1b68fc0bfa249a063c768dd3eed8a383c86c1d966db08617901b1d65da15",
  "https://laws.e-gov.go.jp/api/1/lawdata/322AC0000000067":
    "bca93e805c3f6395a4cf9d96d37be02b4c25d19712e9f97e32615442b2380519",
  "https://laws.e-gov.go.jp/api/1/lawdata/419AC1000000112":
    "0b2c9b05367c5abb7e792211f30e0b02f4da43c550435cc51299958ceead653f",
  "https://www.pref.tochigi.lg.jp/e12/welfare/chiikifukushi/zenpan/1255573950730.html":
    "5e9ab47fda998520f9d0317504e2949373c3eb697aacc33149fd2eac4ee6b6d3",
  "https://www.tax.metro.tokyo.lg.jp/portal/pdf/summary/summary-00.pdf":
    "8afb8523e728a6a09a60f1214236813ae8514083947ca27323f92cb22453c538",
  "https://www.tax.metro.tokyo.lg.jp/documents/d/tax/hijyuu2tsuutatsu":
    "ddd35ca4140e85476cc4e49a703e38facbac5cf13d896293c5d5d8724c295c34",
  "https://www.tax.metro.tokyo.lg.jp/documents/d/tax/hijyutaku":
    "f5d3463ef287c9c90914f4c4d23096ccbd7317b7823a24575106f6832e715a51",
};

const R8_3_GIIN_MINUTE_SHA256: Record<string, string> = {
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=3&minute_id=202": "91127883846fa51aa09f33784ad75fd510cf49de9efb5b386f5d48b1438729e2",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=3&minute_id=203": "762e804431299946ee1c585731b04c28e992a9ef741ee7a748cae2ad30f97383",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=4&minute_id=1": "8af07354cc29f33fa9442effcf60296307417e02323b1f6db58dcbd9442e3bcd",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=4&minute_id=77": "0995590f622a043abdbc89d3a4149aacbb050efef84f1d132423394a37c2f90d",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=4&minute_id=78": "03221e9bd938250927111577c6d7935b4eb20d6d3d69d6f0f75d0bc20e5c3a0a",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=4&minute_id=79": "784b59ff793bf0cf1c239b36870d7d25d3cd4fb11288b555ece009307dce444d",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=4&minute_id=80": "6c5cee7b0e568b912cd6a1aeab4049ba4dc242dc5ae44d0c882c2e084466099f",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=4&minute_id=83": "cd1d967f48607c613935d102b720687249374868ae3236e73d77701c245be8f8",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=4&minute_id=84": "aa3f55d8427b6d173df96952a827ce2eaccf61f016eb1ce00eef616d2846fbfe",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=4&minute_id=86": "8a63a2e22a4349e25c16a71af9bd001f72f8e9acd3fdaafbd690917a5f5aed0a",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=4&minute_id=87": "46d9363c67e8c8c186167adea3335cc5aae7324a0e9fc9ef497d9da1e562d1a7",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=4&minute_id=88": "6c5cee7b0e568b912cd6a1aeab4049ba4dc242dc5ae44d0c882c2e084466099f",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=4&minute_id=92": "e317dfe759cb7531f8471077faa07f6635e5766115a77ca1bec817e8960c0fa7",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=4&minute_id=93": "cd524d0ea6c54c30947e8e5f6073a0c8b9dfc555e94b0553507bc3b052400508",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3209&schedule_id=2&minute_id=112": "2c91f279ff035a655b022208b7caf29e318cf9e02fb05e81b02672dd6c187de9",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3209&schedule_id=2&minute_id=117": "bbf31dd64bd1a6faf3de1cd03e5beec359415347db3d672a4c32c82f891bb381",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3209&schedule_id=2&minute_id=119": "d7d29351a5b9fa1ae52dc99371497d45b740f69c20187a806d1ca8fe9b7b755a",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3209&schedule_id=2&minute_id=121": "7c34cfc72ee20604a94f08d46d7bcc57b4462bc309a39f5a31bcc07f5d8a23ec",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3209&schedule_id=2&minute_id=122": "bcac03c21374c3038d19155f9143f1e5463484cd95a61e20c8bc58a144baf93a",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3209&schedule_id=2&minute_id=124": "602f33f3d88b5c880d2b6f8bbfe464a7448125ec4302ffc09a1df2bf62a462e2",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3209&schedule_id=1&minute_id=5": "cc8757e59ed7fe7127085a5251bb24ea8bdaa65091c96e7af3b4835e4b56e979",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3209&schedule_id=1&minute_id=9": "932769db2ab2ca57c86c4ef44f77bf82da3d42e8c2129cdc3ffc6179fd05d952",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3209&schedule_id=1&minute_id=10": "a44b18392b6c6507a91c39175f60577cfb27abc5cfc3b5e6d730f8c8cb395eaf",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3209&schedule_id=1&minute_id=11": "e089be7c3ad4784fa35e5c65f1879cda22b1b6e3a94b02a2917535ca209aa304",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3209&schedule_id=1&minute_id=12": "6bf5f817c95034e62b88cb3ac215bc0cce9284503d234a82c887859f2f4c6a04",
  "https://ssp.kaigiroku.net/tenant/shinjuku/MinuteView.html?council_id=3215&schedule_id=3&minute_id=1": "573708d331f6894d68d2145cdeecf5c7d0613c10c020b00161c68ee8c582d50e"
};

describe("令和8年第3回定例会 議員提出議案第11〜14号の主張台帳の構造", () => {
  // 条例案2件（否決）と意見書2件（可決）。議決結果ページは区長提出議案しか載せず、
  // 議決結果と会派別の賛否は審議結果PDF、議決日と審議経過は固定した会議録から引く。
  const rows = readLedger(R8_3_GIIN_CLAIM_LEDGER_PATH);
  const giinKeys = new Set([11, 12, 13, 14].map(r8_3GiinKey));
  const giinContents = billContentsWithBillSlug.filter((c) =>
    giinKeys.has(c.bill_slug)
  );

  it("議員提出議案第11〜14号だけを指し、インベントリで公開・レビュー完了になっている", () => {
    expect([...new Set(rows.map((r) => r.item_key))].sort()).toEqual(
      [...giinKeys].sort()
    );

    const items = r8ThirdSessionItems.filter((item) =>
      giinKeys.has(buildR8_3ItemKey(item))
    );
    expect(items).toHaveLength(4);
    for (const item of items) {
      expect(item.hasPublishableContent, item.officialLabel).toBe(true);
      expect(item.reviewCompleted, item.officialLabel).toBe(true);
    }
  });

  it("やさしい版の言いかえ全30件が実際の本文と同じ表現で1対1に台帳へ載る", () => {
    const definitions = rows.filter((row) => row.page_or_section.startsWith("用語説明（"));
    expect(definitions).toHaveLength(30);
    for (const content of giinContents.filter(
      (c) => c.difficulty_level === "easy"
    )) {
      const expected = [
        ...content.content.matchAll(/【([^】]+)】［[^］]+］（＝([^）]+)）/g),
      ].map((match) => `用語「${match[1]}」の言いかえ: ${match[2]}`);
      const actual = definitions.filter(
        (row) => row.item_key === content.bill_slug
      );
      expect(
        actual.every(
          (row) => row.difficulty === "easy" && row.content_field === "content"
        )
      ).toBe(true);
      expect(actual.map((row) => row.final_claim).sort()).toEqual(
        expected.sort()
      );
      expect(
        actual.every((row) => row.source_url && row.evidence_excerpt)
      ).toBe(true);
    }
  });

  it("事実主張の判定はすべて supported である", () => {
    // 出典に記載がない事項は解説本文の「わからないこと」にだけ書き、台帳に行を作らない。
    expect([...new Set(rows.map((r) => r.verdict))]).toEqual(["supported"]);
  });

  it("各変種に、「議案の概要と審議結果」の採決結果行を出典とする審議状況の行がある", () => {
    const voteCounts = new Map<string, number>();
    for (const r of rows) {
      if (r.page_or_section !== "審議状況（議員提出議案の採決結果行）") continue;
      expect(r.source_url, r.claim_id).toBe(R8_3_COUNCIL_RESULTS_PDF);
      const key = `${r.item_key}:${r.difficulty}`;
      voteCounts.set(key, (voteCounts.get(key) ?? 0) + 1);
    }

    expect(voteCounts.size).toBe(12);
  });

  it("採決結果行の引用は、第11・12号が「××〇××××〇×否決」、第13・14号が全9会派の賛成で「可決」", () => {
    const expected: Record<string, string> = {
      [r8_3GiinKey(11)]: "××〇××××〇×否決",
      [r8_3GiinKey(12)]: "××〇××××〇×否決",
      [r8_3GiinKey(13)]: "〇〇〇〇〇〇〇〇〇可決",
      [r8_3GiinKey(14)]: "〇〇〇〇〇〇〇〇〇可決",
    };
    for (const r of rows.filter(
      (r) => r.page_or_section === "審議状況（議員提出議案の採決結果行）"
    )) {
      expect(r.evidence_excerpt.endsWith(expected[r.item_key]), r.claim_id).toBe(
        true
      );
    }
  });

  it("4件×3段の各変種が title / summary / content すべての行を持つ", () => {
    const byVariant = new Map<string, Set<string>>();
    for (const row of rows) {
      const key = `${row.item_key}:${row.difficulty}`;
      const fields = byVariant.get(key) ?? new Set<string>();
      fields.add(row.content_field);
      byVariant.set(key, fields);
    }

    const incomplete = [...byVariant.entries()]
      .filter(([, fields]) =>
        ["title", "summary", "content"].some((f) => !fields.has(f))
      )
      .map(([key]) => key)
      .sort();

    expect(incomplete).toEqual([]);
    expect(byVariant.size).toBe(12);
  });

  it("claim_id が一意で、主張・出典・ハッシュ・位置・引用がいずれも空でない", () => {
    const ids = rows.map((r) => r.claim_id);
    expect(new Set(ids).size).toBe(ids.length);

    const incomplete = rows
      .filter(
        (r) =>
          !r.final_claim ||
          !r.source_url ||
          !/^[0-9a-f]{64}$/.test(r.source_sha256) ||
          !r.page_or_section ||
          !r.evidence_excerpt
      )
      .map((r) => r.claim_id);

    expect(incomplete).toEqual([]);
  });

  it("非会議録出典は固定集合、会議録出典はURLとraw bodyのハッシュを固定する", () => {
    const shaByUrl = new Map<string, Set<string>>();
    for (const r of rows) {
      const shas = shaByUrl.get(r.source_url) ?? new Set<string>();
      shas.add(r.source_sha256);
      shaByUrl.set(r.source_url, shas);
    }

    expect(shaByUrl.has(R8_3_DECISIONS_URL)).toBe(false);
    const minuteUrl = /^https:\/\/ssp\.kaigiroku\.net\/tenant\/shinjuku\/MinuteView\.html\?council_id=(3215|3209)&schedule_id=\d+&minute_id=\d+$/;
    expect([...shaByUrl.keys()].filter((url) => !minuteUrl.test(url)).sort()).toEqual(
      Object.keys(R8_3_GIIN_SOURCE_SHA256).sort()
    );
    expect([...shaByUrl.keys()].filter((url) => minuteUrl.test(url)).sort()).toEqual(
      Object.keys(R8_3_GIIN_MINUTE_SHA256).sort()
    );
    for (const [url, shas] of shaByUrl) {
      expect([...shas], url).toEqual([R8_3_GIIN_SOURCE_SHA256[url] ?? R8_3_GIIN_MINUTE_SHA256[url]]);
    }
  });

  it("12変種すべてが本会議の議決日を示し、hardは採決発言を出典に持つ", () => {
    expect(giinContents).toHaveLength(12);
    for (const c of giinContents) {
      const date = c.difficulty_level === "easy" ? "2026年（令和8年）10月15日（木）"
        : c.difficulty_level === "hard" ? "令和8年10月15日" : "2026年10月15日";
      expect(c.content).toContain(date);
      const voteDate = c.difficulty_level === "easy"
        ? /2026年（令和8年）10月15日（木）の 本会議で 決めました。/
        : c.difficulty_level === "hard"
          ? /本会議の議決日は令和8年10月15日である。/
          : /(?:本会議の議決日は2026年10月15日です。|2026年10月15日の本会議で議決しました。)/;
      expect(c.content).toMatch(voteDate);
      if (c.difficulty_level === "hard") {
        const id = c.bill_slug.endsWith("-11") ? 80 : c.bill_slug.endsWith("-12") ? 88 : 93;
        expect(c.content).toContain(`council_id=3215&schedule_id=4&minute_id=${id}`);
      }
    }
  });

  it("第11・12号の全難易度が反対理由を未確認事項として開示する", () => {
    for (const c of giinContents.filter((c) => /-(11|12)$/.test(c.bill_slug))) {
      expect(c.content).toContain(c.difficulty_level === "easy"
        ? "反対した 会派の 理由は わかりません。"
        : "反対した7会派の反対理由");
    }
  });

  it("第11号の調査対象・反論を保ち、normalは委員会から本会議の順に示す", () => {
    for (const level of ["normal", "hard"]) {
      const c = giinContents.find((c) => c.bill_slug.endsWith("-11") && c.difficulty_level === level)!;
      expect(c.content).toContain("購入前はほとんど外出しなかった人のうち、購入後に外出機会が増えた人が78%");
      expect(c.content).toContain("個人が払うべきお金");
      expect(c.content).toContain("無料なら取りあえずもらおうと考えるため、パスを得る人は増えるに決まっている");
      const debate = c.content.indexOf("委員会の討論は杉山委員のみ");
      expect(c.content.indexOf("### 本会議")).toBeGreaterThan(debate);
      expect(c.content.indexOf("10月15日の本会議で示された")).toBeGreaterThan(c.content.indexOf("### 本会議"));
    }
  });

  it("hardの発言リンクは討論と議決に、出典のハッシュは一次資料表に置く", () => {
    for (const c of giinContents.filter((c) => c.difficulty_level === "hard")) {
      const table = c.content.split("| 資料 | URL | sha256 |")[1].split("やさしい版")[0];
      const ids = c.bill_slug.endsWith("-11") ? [117, 119, 121, 122, 124, 10, 78]
        : c.bill_slug.endsWith("-12") ? [84, 86] : [1, 92, 93];
      for (const id of ids) {
        expect(table).toContain(`minute_id=${id} |`);
        if (/-(11|12)$/.test(c.bill_slug)) {
          expect(c.content.split("## 5. 討論と議決")[1].split("## 6.")[0]).toContain(`minute_id=${id}`);
        }
      }
    }
  });

  it("第11・12号は少数意見報告と討論を区別し、反対討論の不在を明記する", () => {
    for (const c of giinContents.filter((c) => /-(11|12)$/.test(c.bill_slug))) {
      if (c.difficulty_level === "easy") {
        expect(c.content).toContain("反対した 会派からの 発言も ありませんでした。");
      } else {
        // §4 fixes this sentence for both normal and hard, overriding hard prose style.
        expect(c.content).toContain("反対した会派からの本会議討論はありませんでした。");
        expect(c.content).toContain("本会議で討論は行われず、少数意見報告の後に起立採決");
        expect(c.content).toContain("提出者を代表して");
        if (c.bill_slug.endsWith("-11")) {
          expect(c.content).toContain(c.difficulty_level === "hard" ? "反対討論はなかった" : "反対討論はありませんでした");
          expect(c.content).toContain("のづケン委員");
        }
      }
    }
  });

  it("見出しの順序を全12変種で固定する", () => {
    const ordinance: Record<string, string[]> = {
      easy: ["この議案は 何ですか", "だれが 出しましたか", "何を 足しますか", "いつから 始まりますか", "賛成と 反対の 意見", "この議案は どうなりましたか", "わからない こと"],
      normal: ["どういう仕組みの話か", "だれが提出したのか", "何が追加されるのか", "いつから始まるのか", "審議の経過", "この議案のゆくえ", "分からないこと"],
      hard: ["1. 議案の基本情報", "2. 条例の骨子", "3. 概要資料が示す改正の位置づけ", "4. 施行期日と経過措置", "5. 討論と議決", "6. 資料から読み取れない事項", "7. 一次資料一覧"],
    };
    const opinion: Record<string, string[]> = {
      easy: ["この議案は 何ですか", "新しく できる 国の 組織", "なぜ 出したのですか", "国に 求める こと", "だれに 出しましたか", "この議案は どうなりましたか", "わからない こと"],
      normal: ["意見書が指摘していること", "国に求めていること", "あて先", "この議案のゆくえ", "分からないこと"],
      hard: ["1. 議案の基本情報", "2. 意見書の本文の要点", "3. 要望事項", "4. 議決", "5. 出典に記載がない事項", "6. 参照した一次資料"],
    };
    for (const c of giinContents) {
      let expected = /-(11|12)$/.test(c.bill_slug) ? ordinance[c.difficulty_level] : opinion[c.difficulty_level];
      if (c.bill_slug.endsWith("-14") && c.difficulty_level !== "hard") {
        expected = c.difficulty_level === "easy"
          ? ["この議案は 何ですか", "なぜ 出したのですか", "東京都に 求める こと", "だれに 出しましたか", "この議案は どうなりましたか", "わからない こと"]
          : ["意見書が指摘していること", "東京都に求めていること", "あて先", "この議案のゆくえ", "分からないこと"];
      }
      expect([...c.content.matchAll(/^## (.+)$/gm)].map((m) => m[1]), `${c.bill_slug}:${c.difficulty_level}`).toEqual(expected);
    }
  });

  it("賛成した会派を提出者と書かず、提出者は「わからないこと」に置く", () => {
    for (const c of giinContents) {
      const label = `${c.bill_slug}:${c.difficulty_level}`;
      expect(c.content, label).not.toMatch(/提出者[はが:：]\s*(?:日本共産党|いのちの党)/);
      expect(c.content, label).toMatch(/提出|出したか/);
    }
  });

  it("各変種に「わからないこと」系の節がある", () => {
    const heading = {
      easy: "## わからない こと",
      normal: "## 分からないこと",
    } as Record<string, string>;
    for (const c of giinContents) {
      const label = `${c.bill_slug}:${c.difficulty_level}`;
      if (c.difficulty_level === "hard") {
        expect(c.content, label).toMatch(
          /## (?:6\. 資料から読み取れない事項|5\. 出典に記載がない事項)/
        );
      } else {
        expect(c.content, label).toContain(heading[c.difficulty_level]);
      }
    }
  });

  it("本文に出てくる出典URLはすべて台帳に載っている", () => {
    const ledgerUrls = new Set(rows.map((r) => r.source_url));
    const missing = new Set<string>();

    for (const content of giinContents) {
      const text = `${content.title}\n${content.summary}\n${content.content}`;
      for (const url of text.match(/https?:\/\/[^\s|)]+/g) ?? []) {
        if (!ledgerUrls.has(url)) missing.add(url);
      }
    }

    expect([...missing].sort()).toEqual([]);
  });
});

/** 本会議の会議録の発言（council_id 3163 = 令和8年第1回定例会）。キャプチャは schedule_id。 */
const MINUTE_VIEW_URL =
  /^https:\/\/ssp\.kaigiroku\.net\/tenant\/shinjuku\/MinuteView\.html\?council_id=3163&schedule_id=(2|5)&minute_id=\d+$/;

describe("令和8年第1回定例会パイロット5件の主張台帳の構造", () => {
  // 議決済みの案件。議決結果は議決結果ページと「議案の概要と審議結果」から supported で引く。
  // 採決日は本会議の会議録、可決の表記は各行が引用する資料で個別に確かめる。
  const rows = readLedger(R8_1_PILOT_CLAIM_LEDGER_PATH);
  // 解説を公開した案件は議員提出議案第1〜5号の追加で増えたので、パイロットの5件は明示的に固定する。
  const pilotKeys = new Set([
    "shinjuku-2026-r1-gian-1",
    "shinjuku-2026-r1-gian-5",
    "shinjuku-2026-r1-gian-20",
    "shinjuku-2026-r1-gian-31",
    "shinjuku-2026-r1-giin-6",
  ]);

  it("パイロット5件すべてを指し、それ以外を指さない", () => {
    expect(pilotKeys.size).toBe(5);
    for (const key of pilotKeys) {
      expect(r8FirstSessionItems.map(buildR8_1ItemKey)).toContain(key);
    }
    expect([...new Set(rows.map((r) => r.item_key))].sort()).toEqual(
      [...pilotKeys].sort()
    );
  });

  it("判定は supported か needs_source のいずれかである", () => {
    expect([...new Set(rows.map((r) => r.verdict))].sort()).toEqual([
      "needs_source",
      "supported",
    ]);
  });

  it("needs_source は「出典に記載がない事項」の行だけで、定型の注記を持つ", () => {
    // needs_source を事実主張の逃げ道にしない。
    // 一次資料に根拠がある主張は必ず supported として引用を持つ。
    const bad = rows
      .filter((r) =>
        r.verdict === "needs_source"
          ? r.page_or_section !== "出典に記載がない事項" ||
            r.evidence_excerpt !== R8_1_NO_SOURCE_NOTE
          : r.page_or_section === "出典に記載がない事項" ||
            r.evidence_excerpt === R8_1_NO_SOURCE_NOTE
      )
      .map((r) => r.claim_id);

    expect(bad).toEqual([]);
  });

  it("各変種に「出典に記載がない事項」の行が1行以上ある", () => {
    const withUnknowns = new Set(
      rows
        .filter((r) => r.page_or_section === "出典に記載がない事項")
        .map((r) => `${r.item_key}:${r.difficulty}`)
    );

    expect(withUnknowns.size).toBe(15);
  });

  it("審議状況の行は各変種に1行以上あり、すべて supported（議決結果は出典に載っている）", () => {
    const counts = new Map<string, number>();
    for (const r of rows.filter((row) =>
      row.page_or_section.startsWith("審議状況")
    )) {
      expect(r.verdict, r.claim_id).toBe("supported");
      const key = `${r.item_key}:${r.difficulty}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    expect(counts.size).toBe(15);
    expect([...counts.values()].every((n) => n >= 1)).toBe(true);
  });

  it("claim_id が一意である", () => {
    const ids = rows.map((r) => r.claim_id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("複数条文・資料にまたがる要約は根拠ごとの原子的な行に分かれている", () => {
    const claims = rows.map((row) => ({
      item: row.item_key,
      claim: row.final_claim,
      section: row.page_or_section,
    }));

    expect(claims).toEqual(
      expect.arrayContaining([
        {
          item: "shinjuku-2026-r1-gian-1",
          claim: "要約: 第3表で債務負担行為（債務保証）を定める",
          section: "第3表 債務負担行為（債務保証）",
        },
        {
          item: "shinjuku-2026-r1-gian-31",
          claim: "要約: 状況届・結果届（第6条）を定める",
          section: "第6条",
        },
        {
          item: "shinjuku-2026-r1-gian-31",
          claim: "要約: 公表を定める",
          section: "第12条",
        },
      ])
    );

    const compoundRegressions = rows
      .filter(
        (row) =>
          row.content_field === "summary" &&
          (row.final_claim.includes("第2表・第3表") ||
            row.final_claim.includes("状況届・結果届（第6条）、完了届") ||
            row.final_claim.includes("勧告・公表を定める") ||
            row.final_claim.includes("7項目を国会と政府"))
      )
      .map((row) => row.claim_id);

    expect(compoundRegressions).toEqual([]);
  });

  it("主張・出典・ハッシュ・位置・引用がいずれも空でない", () => {
    const incomplete = rows
      .filter(
        (r) =>
          !r.final_claim ||
          !r.source_url ||
          !/^[0-9a-f]{64}$/.test(r.source_sha256) ||
          !r.page_or_section ||
          !r.evidence_excerpt
      )
      .map((r) => r.claim_id);

    expect(incomplete).toEqual([]);
  });

  it("出典はパイロット5件の一次資料と第1回定例会の本会議の会議録だけで、URL ごとの sha256 は1つ（資料は計画に記載の値と一致）", () => {
    const shaByUrl = new Map<string, Set<string>>();
    for (const r of rows) {
      const shas = shaByUrl.get(r.source_url) ?? new Set<string>();
      shas.add(r.source_sha256);
      shaByUrl.set(r.source_url, shas);
    }

    for (const [url, shas] of shaByUrl) {
      expect([...shas], url).toHaveLength(1);
      if (MINUTE_VIEW_URL.test(url)) continue;
      expect([...shas], url).toEqual([R8_1_PILOT_SOURCE_SHA256[url]]);
    }
  });

  it("議決の日付は会議録で確かめた日と一致する（第5号議案は2月17日、ほかは3月24日）", () => {
    // 会議録: 第1日第1号（2月17日）の schedule 2、第4日第4号（3月24日）の schedule 5。
    const votedRows = rows.filter((r) =>
      r.page_or_section.startsWith("審議状況（本会議")
    );
    const scheduleByItem = new Map<string, Set<string>>();
    for (const r of votedRows) {
      const schedule = r.source_url.match(MINUTE_VIEW_URL)?.[1];
      expect(schedule, r.claim_id).toBeDefined();
      const set = scheduleByItem.get(r.item_key) ?? new Set<string>();
      set.add(schedule ?? "");
      scheduleByItem.set(r.item_key, set);
    }

    expect(Object.fromEntries(scheduleByItem.entries())).toEqual({
      "shinjuku-2026-r1-gian-1": new Set(["5"]),
      "shinjuku-2026-r1-gian-5": new Set(["2"]),
      "shinjuku-2026-r1-gian-20": new Set(["5"]),
      "shinjuku-2026-r1-gian-31": new Set(["5"]),
      "shinjuku-2026-r1-giin-6": new Set(["5"]),
    });
  });

  it("5件×3段の各変種が title / summary / content すべての行を持つ", () => {
    const byVariant = new Map<string, Set<string>>();
    for (const row of rows) {
      const key = `${row.item_key}:${row.difficulty}`;
      const fields = byVariant.get(key) ?? new Set<string>();
      fields.add(row.content_field);
      byVariant.set(key, fields);
    }

    const incomplete = [...byVariant.entries()]
      .filter(([, fields]) =>
        ["title", "summary", "content"].some((f) => !fields.has(f))
      )
      .map(([key]) => key)
      .sort();

    expect(incomplete).toEqual([]);
    expect(byVariant.size).toBe(15);
  });

  it("本文の採決日は会議録の日付と一致する（第5号議案だけ2月17日、ほかは3月24日）", () => {
    // 実装計画は全件を3月24日とするが、第5号議案は2月17日の本会議で先に可決されている。
    const expectedDate: Record<string, string> = {
      "shinjuku-2026-r1-gian-1": "3月24日",
      "shinjuku-2026-r1-gian-5": "2月17日",
      "shinjuku-2026-r1-gian-20": "3月24日",
      "shinjuku-2026-r1-gian-31": "3月24日",
      "shinjuku-2026-r1-giin-6": "3月24日",
    };

    for (const c of billContentsWithBillSlug.filter((c) =>
      pilotKeys.has(c.bill_slug)
    )) {
      const label = `${c.bill_slug}:${c.difficulty_level}`;
      const dates = [
        ...`${c.summary}\n${c.content}`.matchAll(/(\d+月\d+日)の\s*本会議/g),
      ].map((m) => m[1]);

      // 解説は議決の日付を本会議の日として必ず書く
      expect(dates.length, label).toBeGreaterThan(0);
      for (const date of dates) {
        expect(date, label).toBe(expectedDate[c.bill_slug]);
      }
    }
  });

  it("本文に出てくる出典URLはすべて台帳に載っている", () => {
    const ledgerUrls = new Set(rows.map((r) => r.source_url));
    const missing = new Set<string>();

    for (const content of billContentsWithBillSlug) {
      if (!pilotKeys.has(content.bill_slug)) continue;
      const text = `${content.title}\n${content.summary}\n${content.content}`;
      for (const url of text.match(/https?:\/\/[^\s|)]+/g) ?? []) {
        if (!ledgerUrls.has(url)) missing.add(url);
      }
    }

    expect([...missing].sort()).toEqual([]);
  });
});

/** 議員提出議案第1〜5号の出典URLと、取得時点の sha256。会議録は発言ごとに別のURLで、sha256 は API が返す body の値。 */
const R8_1_GIIN_SOURCE_SHA256: Record<string, string> = {
  "https://www.city.shinjuku.lg.jp/content/000452334.pdf":
    "22ba4f49b18c96bd1fa26241606257c05477f38e25ac46d6f8e4f416a2cedbf2",
  // HTML は区が更新すると変わる。2026-10-03 に取得した時点の値。
  [R8_1_COUNCIL_SESSION_URL]:
    "869549fe3ba94ac28c6e8fd003d4ad71484501a78203fc7a885109aae4ab487c",
};

/** 本会議 3月24日（schedule 5）の会議録の発言。議員提出議案第1〜5号はすべてこの日に採決された。 */
const MINUTE_VIEW_URL_3_24 =
  /^https:\/\/ssp\.kaigiroku\.net\/tenant\/shinjuku\/MinuteView\.html\?council_id=3163&schedule_id=5&minute_id=(\d+)$/;

describe("令和8年第1回定例会 議員提出議案第1〜5号の主張台帳の構造", () => {
  // 否決された条例案5件。議決結果ページは区長提出議案しか載せないので、
  // 否決は「議案の概要と審議結果」（採決結果行）と本会議の会議録から supported で引く。
  const rows = readLedger(R8_1_GIIN_CLAIM_LEDGER_PATH);
  const giinKeys = new Set(
    [1, 2, 3, 4, 5].map((itemNumber) =>
      buildR8_1ItemKey({ itemType: "giin", itemNumber })
    )
  );

  it("議員提出議案第1〜5号だけを指し、インベントリで公開・レビュー済みになっている", () => {
    expect([...new Set(rows.map((r) => r.item_key))].sort()).toEqual(
      [...giinKeys].sort()
    );

    const items = r8FirstSessionItems.filter((item) =>
      giinKeys.has(buildR8_1ItemKey(item))
    );
    expect(items).toHaveLength(5);
    for (const item of items) {
      expect(item.hasPublishableContent, item.officialLabel).toBe(true);
      expect(item.reviewCompleted, item.officialLabel).toBe(true);
      expect(item.decision, item.officialLabel).toBe("否決");
    }
  });

  it("事実主張の判定はすべて supported である", () => {
    expect([...new Set(rows.map((r) => r.verdict))]).toEqual(["supported"]);
  });

  it("各変種に supported の審議状況の行がある", () => {
    const statusCounts = new Map<string, number>();
    for (const r of rows) {
      const key = `${r.item_key}:${r.difficulty}`;
      if (r.page_or_section.startsWith("審議状況")) {
        expect(r.verdict, r.claim_id).toBe("supported");
        statusCounts.set(key, (statusCounts.get(key) ?? 0) + 1);
      }
    }

    expect(statusCounts.size).toBe(15);
  });

  it("5件×3段の各変種が title / summary / content すべての行を持つ", () => {
    const byVariant = new Map<string, Set<string>>();
    for (const row of rows) {
      const key = `${row.item_key}:${row.difficulty}`;
      const fields = byVariant.get(key) ?? new Set<string>();
      fields.add(row.content_field);
      byVariant.set(key, fields);
    }

    const incomplete = [...byVariant.entries()]
      .filter(([, fields]) =>
        ["title", "summary", "content"].some((f) => !fields.has(f))
      )
      .map(([key]) => key)
      .sort();

    expect(incomplete).toEqual([]);
    expect(byVariant.size).toBe(15);
  });

  it("claim_id が一意で、主張・出典・ハッシュ・位置・引用がいずれも空でない", () => {
    const ids = rows.map((r) => r.claim_id);
    expect(new Set(ids).size).toBe(ids.length);

    const incomplete = rows
      .filter(
        (r) =>
          !r.final_claim ||
          !r.source_url ||
          !/^[0-9a-f]{64}$/.test(r.source_sha256) ||
          !r.page_or_section ||
          !r.evidence_excerpt
      )
      .map((r) => r.claim_id);

    expect(incomplete).toEqual([]);
  });

  it("出典は概要PDF・会期ページ・3月24日の会議録だけで、議決結果ページ（区長提出議案のみ）は引かない", () => {
    const shaByUrl = new Map<string, Set<string>>();
    for (const r of rows) {
      const shas = shaByUrl.get(r.source_url) ?? new Set<string>();
      shas.add(r.source_sha256);
      shaByUrl.set(r.source_url, shas);
    }

    expect(shaByUrl.has(R8_1_DECISIONS_URL)).toBe(false);
    for (const [url, shas] of shaByUrl) {
      expect([...shas], url).toHaveLength(1);
      if (MINUTE_VIEW_URL_3_24.test(url)) continue;
      expect([...shas], url).toEqual([R8_1_GIIN_SOURCE_SHA256[url]]);
    }
  });

  it("議決の日付は3月24日の会議録で確かめ、採決結果は議案ごとの発言を引く（第4号と第5号は別の発言）", () => {
    const resultMinute: Record<string, string> = {
      "shinjuku-2026-r1-giin-1": "102",
      "shinjuku-2026-r1-giin-2": "14",
      "shinjuku-2026-r1-giin-3": "110",
      "shinjuku-2026-r1-giin-4": "117",
      "shinjuku-2026-r1-giin-5": "118",
    };

    for (const [itemKey, minute] of Object.entries(resultMinute)) {
      const cited = new Set(
        rows
          .filter(
            (r) =>
              r.item_key === itemKey &&
              r.page_or_section === "審議状況（本会議 3月24日 議長）" &&
              r.evidence_excerpt === "起立少数と認めます。本案は、否決されました"
          )
          .map((r) => r.source_url.match(MINUTE_VIEW_URL_3_24)?.[1])
      );

      expect([...cited], itemKey).toEqual([minute]);
    }

    for (const c of billContentsWithBillSlug.filter((c) =>
      giinKeys.has(c.bill_slug)
    )) {
      const label = `${c.bill_slug}:${c.difficulty_level}`;
      const text = `${c.summary}\n${c.content}`;
      // easy / normal は「3月24日の本会議」、hard は「本会議 令和8年3月24日」と書く。
      expect(text, label).toContain("3月24日");
      for (const m of text.matchAll(/(\d+月\d+日)の\s*本会議/g)) {
        expect(m[1], label).toBe("3月24日");
      }
    }
  });

  it("会派別の賛否は概要PDFの採決結果行を根拠にし、共産・れいわが賛成、ほか6会派が反対と書いている", () => {
    for (const key of giinKeys) {
      const voteRows = rows.filter(
        (r) =>
          r.item_key === key &&
          r.page_or_section === "審議状況（議員提出議案の採決結果行）"
      );

      expect(voteRows.length, key).toBeGreaterThanOrEqual(3);
      for (const r of voteRows) {
        expect(r.source_url, r.claim_id).toBe(R8_1_COUNCIL_RESULTS_PDF);
        expect(r.evidence_excerpt, r.claim_id).toContain("×　×　○　×　×　×　×　○");
      }
    }
  });

  it("少数意見の報告を「討論」と呼ばない", () => {
    // 会議録は少数意見の報告の直後に起立採決へ進んでおり、この5件には討論がない。
    for (const c of billContentsWithBillSlug.filter((c) =>
      giinKeys.has(c.bill_slug)
    )) {
      const text = `${c.title}\n${c.summary}\n${c.content}`;
      expect(text, `${c.bill_slug}:${c.difficulty_level}`).not.toMatch(
        /賛成討論|反対討論|賛否の討論/
      );
    }
  });

  it("発言内容について区が確認していないとは断定しない", () => {
    for (const c of billContentsWithBillSlug.filter((c) =>
      giinKeys.has(c.bill_slug)
    )) {
      const text = `${c.title}\n${c.summary}\n${c.content}`;
      expect(text, `${c.bill_slug}:${c.difficulty_level}`).not.toMatch(
        /区が(?:\s*調べた\s*ことでは\s*ありません|確認した事実では(?:ありません|ない))/
      );
    }
  });

  it("本文に出てくる出典URLはすべて台帳に載っている", () => {
    const ledgerUrls = new Set(rows.map((r) => r.source_url));
    const missing = new Set<string>();

    for (const content of billContentsWithBillSlug) {
      if (!giinKeys.has(content.bill_slug)) continue;
      const text = `${content.title}\n${content.summary}\n${content.content}`;
      for (const url of text.match(/https?:\/\/[^\s|)]+/g) ?? []) {
        if (!ledgerUrls.has(url)) missing.add(url);
      }
    }

    expect([...missing].sort()).toEqual([]);
  });
});

/** 予算関連議案11件の出典URLと、取得時点の sha256。会議録は発言ごとに別のURLで、sha256 は API が返す body の値。 */
const R8_1_BUDGET_SOURCE_SHA256: Record<string, string> = {
  "https://www.city.shinjuku.lg.jp/content/000448412.pdf":
    "ed5f5fcc4ff84f64868da0d16a95bba5a9b0cdc60a7fd1122aa78d88bc6e873f",
  "https://www.city.shinjuku.lg.jp/content/000448413.pdf":
    "02a73417a063870b1a61c2cd6b0e5ffbe11cc318a301f68da79c32b5c749d616",
  "https://www.city.shinjuku.lg.jp/content/000448488.pdf":
    "47e837a8ce5c4fcd9d34bff3c2419b966b50822cad413c20cbaa0c4b24e24f89",
  "https://www.city.shinjuku.lg.jp/content/000448416.pdf":
    "0925b384cfe3b4e76dadfca0f0ecf49c6d7f17a75e2b119ebd8fbcaafdaaeec3",
  "https://www.city.shinjuku.lg.jp/content/000448417.pdf":
    "c5c9f0f096c373e7894e441508ed0d800d9af0962757f8bc2fce3306080ba5ce",
  "https://www.city.shinjuku.lg.jp/content/000448418.pdf":
    "f33d80167dc1baa073c68dac44d8d2395b5d52382d889eaf211f64daa70088be",
  "https://www.city.shinjuku.lg.jp/content/000448419.pdf":
    "167fb43e64a7e3af56a2a4e37a34a2d888c32c6bf39fc111c2bbf03b2780dc29",
  "https://www.city.shinjuku.lg.jp/content/000451609.pdf":
    "1c3d2b237f858f77d4e6b98d5dde46aa057b3b9dccae30e47a317d988d9eaccd",
  "https://www.city.shinjuku.lg.jp/content/000451610.pdf":
    "5d82fbdfc9d9d856b8b0f3c8f7fa29e853c84ed7b5b88bca3ea7e290bae6000f",
  "https://www.city.shinjuku.lg.jp/content/000451611.pdf":
    "24a345183e77ed48146fa02578def3867d966d982a15885f85db19c4e6e72c49",
  "https://www.city.shinjuku.lg.jp/content/000451612.pdf":
    "ed41abb21cafd251055ed13e249d3aab5c2e9d87f3fb4096acbd6772a2163b68",
  "https://www.city.shinjuku.lg.jp/content/000447773.pdf":
    "ae9c609468cf9087cd0ab31135321304662e24b0eb45121def2ff27bb4a89164",
  "https://www.city.shinjuku.lg.jp/content/000450968.pdf":
    "6f24c163553ee75dda2dfbfb35cf15aeb8a57fdc20e8eb8eebc9c916db34c497",
  "https://www.city.shinjuku.lg.jp/content/000451608.pdf":
    "05f4b686bcc5f7f240355042ac4bf08a3392abcb19dde2d9972fd5c626d63c22",
  "https://www.city.shinjuku.lg.jp/content/000452334.pdf":
    "22ba4f49b18c96bd1fa26241606257c05477f38e25ac46d6f8e4f416a2cedbf2",
  // HTML は区が更新すると変わる。2026-10-03 に取得した時点の値。
  [R8_1_DECISIONS_URL]:
    "7c2b6f68db1b433b860b35d176b4dd9211e78582ec9de718fcfefe68b22d896a",
  [R8_1_COUNCIL_SESSION_URL]:
    "869549fe3ba94ac28c6e8fd003d4ad71484501a78203fc7a885109aae4ab487c",
};

describe("令和8年第1回定例会 予算関連議案11件の主張台帳の構造", () => {
  // 実装計画（implementation_plan.md）は第2〜4号議案の予算規模、第7号・第38号・第40号議案の補正理由などを
  // 一次資料と違う内容で書いていたため、台帳は一次資料の抽出テキストと機械照合して作っている。
  const rows = readLedger(R8_1_BUDGET_CLAIM_LEDGER_PATH);
  const budgetNumbers = [2, 3, 4, 6, 7, 8, 9, 37, 38, 39, 40];
  const budgetKeys = new Set(
    budgetNumbers.map((itemNumber) =>
      buildR8_1ItemKey({ itemType: "gian", itemNumber })
    )
  );
  // 「議案の概要と審議結果」の採決結果行の賛否（列の並び: 自参ク 公明 共産 新宿会 民無ク 維新 現役 れいわ）。
  const votePattern: Record<number, string> = {
    2: "○○×○○○○×",
    3: "○○×○○○○×",
    4: "○○×○○○○×",
    6: "○○×○○○○○",
    7: "○○○○○○○○",
    8: "○○○○○○○○",
    9: "○○×○○○○○",
    37: "○○○○○○○○",
    38: "○○×○○○○×",
    39: "○○○○○○○○",
    40: "○○○○○○○○",
  };

  it("予算関連議案11件だけを指し、インベントリで公開・レビュー済み・原案可決になっている", () => {
    expect([...new Set(rows.map((r) => r.item_key))].sort()).toEqual(
      [...budgetKeys].sort()
    );

    const items = r8FirstSessionItems.filter((item) =>
      budgetKeys.has(buildR8_1ItemKey(item))
    );
    expect(items).toHaveLength(11);
    for (const item of items) {
      expect(item.hasPublishableContent, item.officialLabel).toBe(true);
      expect(item.reviewCompleted, item.officialLabel).toBe(true);
      expect(item.decision, item.officialLabel).toBe("原案可決");
    }
  });

  it("判定はすべて supported である（出典に記載がない事項は事実主張として台帳に載せない）", () => {
    expect([...new Set(rows.map((r) => r.verdict))]).toEqual(["supported"]);
  });

  it("各変種に supported の審議状況の行があり、33変種すべてが title / summary / content の行を持つ", () => {
    const statusKeys = new Set<string>();
    const byVariant = new Map<string, Set<string>>();
    for (const r of rows) {
      const key = `${r.item_key}:${r.difficulty}`;
      const fields = byVariant.get(key) ?? new Set<string>();
      fields.add(r.content_field);
      byVariant.set(key, fields);
      if (r.page_or_section.startsWith("審議状況")) statusKeys.add(key);
    }

    expect(statusKeys.size).toBe(33);
    expect(byVariant.size).toBe(33);
    const incomplete = [...byVariant.entries()]
      .filter(([, fields]) =>
        ["title", "summary", "content"].some((f) => !fields.has(f))
      )
      .map(([key]) => key)
      .sort();
    expect(incomplete).toEqual([]);
  });

  it("claim_id が一意で、主張・出典・ハッシュ・位置・引用がいずれも空でない", () => {
    const ids = rows.map((r) => r.claim_id);
    expect(new Set(ids).size).toBe(ids.length);

    const incomplete = rows
      .filter(
        (r) =>
          !r.final_claim ||
          !r.source_url ||
          !/^[0-9a-f]{64}$/.test(r.source_sha256) ||
          !r.page_or_section ||
          !r.evidence_excerpt
      )
      .map((r) => r.claim_id);

    expect(incomplete).toEqual([]);
  });

  it("出典は予算関連議案の一次資料・議決結果ページ・会期ページ・3月24日の会議録だけで、URL ごとの sha256 は1つ（資料は取得時の値と一致）", () => {
    const shaByUrl = new Map<string, Set<string>>();
    for (const r of rows) {
      const shas = shaByUrl.get(r.source_url) ?? new Set<string>();
      shas.add(r.source_sha256);
      shaByUrl.set(r.source_url, shas);
    }

    for (const [url, shas] of shaByUrl) {
      expect([...shas], url).toHaveLength(1);
      if (MINUTE_VIEW_URL_3_24.test(url)) continue;
      expect([...shas], url).toEqual([R8_1_BUDGET_SOURCE_SHA256[url]]);
    }
  });

  it("各議案の全文PDFを根拠に、予算額・補正額を第1条から引いている", () => {
    const fullText: Record<number, string> = {
      2: "000448412",
      3: "000448413",
      4: "000448488",
      6: "000448416",
      7: "000448417",
      8: "000448418",
      9: "000448419",
      37: "000451609",
      38: "000451610",
      39: "000451611",
      40: "000451612",
    };

    for (const n of budgetNumbers) {
      const key = buildR8_1ItemKey({ itemType: "gian", itemNumber: n });
      const article1 = rows.filter(
        (r) => r.item_key === key && r.page_or_section === "第1条"
      );
      expect(article1.length, key).toBeGreaterThanOrEqual(3);
      for (const r of article1) {
        expect(r.source_url, r.claim_id).toBe(
          `https://www.city.shinjuku.lg.jp/content/${fullText[n]}.pdf`
        );
      }
    }
  });

  it("会派別の賛否は概要PDFの採決結果行を根拠にし、列の並びの賛否と一致する", () => {
    for (const n of budgetNumbers) {
      const key = buildR8_1ItemKey({ itemType: "gian", itemNumber: n });
      const voteRows = rows.filter(
        (r) =>
          r.item_key === key &&
          r.page_or_section === "審議状況（議案の概要と審議結果の採決結果行）"
      );

      expect(voteRows.length, key).toBeGreaterThanOrEqual(3);
      for (const r of voteRows) {
        expect(r.source_url, r.claim_id).toBe(R8_1_COUNCIL_RESULTS_PDF);
        expect(r.evidence_excerpt, r.claim_id).toContain(
          `${votePattern[n]}可決`
        );
      }
    }
  });

  it("本文の反対会派の数は採決結果行の × の数と一致する（hard の表と easy の一覧）", () => {
    for (const n of budgetNumbers) {
      const key = buildR8_1ItemKey({ itemType: "gian", itemNumber: n });
      const against = [...votePattern[n]].filter((c) => c === "×").length;
      const hard = billContentsWithBillSlug.find(
        (c) => c.bill_slug === key && c.difficulty_level === "hard"
      );
      const easy = billContentsWithBillSlug.find(
        (c) => c.bill_slug === key && c.difficulty_level === "easy"
      );

      expect(
        [...(hard?.content ?? "").matchAll(/\| 反対 \|/g)].length,
        key
      ).toBe(against);
      expect(
        [...(hard?.content ?? "").matchAll(/\| 賛成 \|/g)].length,
        key
      ).toBe(8 - against);
      expect(
        [...(easy?.content ?? "").matchAll(/^- 反対: /gm)].length,
        key
      ).toBe(against);
      expect(
        [...(easy?.content ?? "").matchAll(/^- 賛成: /gm)].length,
        key
      ).toBe(8 - against);
    }
  });

  it("採決方法は反対会派がある議案が起立、全会派賛成の議案が異議なしで、会議録の発言を引く", () => {
    for (const n of budgetNumbers) {
      const key = buildR8_1ItemKey({ itemType: "gian", itemNumber: n });
      const unanimous = !votePattern[n].includes("×");
      const resultRows = rows.filter(
        (r) =>
          r.item_key === key &&
          r.page_or_section === "審議状況（本会議 3月24日 議長）" &&
          r.evidence_excerpt.includes("本案は")
      );

      expect(resultRows.length, key).toBeGreaterThanOrEqual(1);
      for (const r of resultRows) {
        expect(MINUTE_VIEW_URL_3_24.test(r.source_url), r.claim_id).toBe(true);
        expect(
          r.evidence_excerpt.startsWith(unanimous ? "異議なしと認めます" : "起立多数と認めます"),
          r.claim_id
        ).toBe(true);
      }
    }
  });

  it("議決の日付は11件とも3月24日（会議録の第4日第4号）で、本文もその日を本会議の日として書いている", () => {
    for (const c of billContentsWithBillSlug.filter((c) =>
      budgetKeys.has(c.bill_slug)
    )) {
      const label = `${c.bill_slug}:${c.difficulty_level}`;
      const text = `${c.summary}\n${c.content}`;
      expect(text, label).toContain("3月24日");
      for (const m of text.matchAll(/(\d+月\d+日)の\s*本会議/g)) {
        expect(m[1], label).toBe("3月24日");
      }
    }
  });

  it("実装計画の誤った金額（第2〜4号議案の予算規模）を本文に書かず、全文PDFの総額を書いている", () => {
    const totals: Record<number, { right: string; wrong: string }> = {
      2: { right: "38,291,549", wrong: "287億" },
      3: { right: "27,858,976", wrong: "299億" },
      4: { right: "9,955,404", wrong: "72億" },
    };

    for (const [n, { right, wrong }] of Object.entries(totals)) {
      const key = buildR8_1ItemKey({ itemType: "gian", itemNumber: Number(n) });
      const hard = billContentsWithBillSlug.find(
        (c) => c.bill_slug === key && c.difficulty_level === "hard"
      );

      expect(hard?.content, key).toContain(right);
      for (const c of billContentsWithBillSlug.filter(
        (c) => c.bill_slug === key
      )) {
        expect(`${c.summary}\n${c.content}`, key).not.toContain(wrong);
      }
    }
  });

  it("本文に出てくる出典URLはすべて台帳に載っている", () => {
    const ledgerUrls = new Set(rows.map((r) => r.source_url));
    const missing = new Set<string>();

    for (const content of billContentsWithBillSlug) {
      if (!budgetKeys.has(content.bill_slug)) continue;
      const text = `${content.title}\n${content.summary}\n${content.content}`;
      for (const url of text.match(/https?:\/\/[^\s|)]+/g) ?? []) {
        if (!ledgerUrls.has(url)) missing.add(url);
      }
    }

    expect([...missing].sort()).toEqual([]);
  });
});

/** 条例案 Group A 10件の出典URLと、取得時点の sha256。会議録は発言ごとに別のURLで、sha256 は API が返す body の値。 */
const R8_1_ORDINANCES_A_SOURCE_SHA256: Record<string, string> = {
  "https://www.city.shinjuku.lg.jp/content/000448426.pdf":
    "52d6787e3d2e916924b78ddaba30ad14fb7e149cdb2102946034b6b91744295b",
  "https://www.city.shinjuku.lg.jp/content/000448427.pdf":
    "d60b06e949dad89dde7369f28775966b1f3118fa96fcde89e63173d05e0a1229",
  "https://www.city.shinjuku.lg.jp/content/000448428.pdf":
    "1b7d98e542f1e28cdbfc69410274553ee945f393f21c7e5c0c3ece82c4e0c1be",
  "https://www.city.shinjuku.lg.jp/content/000448429.pdf":
    "ea7770fc2dd74ad2d990160007672b0cdf2ff7d1957209ce4e3575543f7418fe",
  "https://www.city.shinjuku.lg.jp/content/000448430.pdf":
    "d8c713d0a9df19109d7d58c4e01a35a8bf6531aa456b16bd969a5988fd349b05",
  "https://www.city.shinjuku.lg.jp/content/000448431.pdf":
    "bd762ef61228a64d4cdeca831a11f10316b03b4cf70a4ceb0e17b36f153ba989",
  "https://www.city.shinjuku.lg.jp/content/000448432.pdf":
    "0fac12a2deb1f09a18176e4628726c26f34088aea7d542838233c7cec8892b05",
  "https://www.city.shinjuku.lg.jp/content/000448433.pdf":
    "6046c4988056b12f1ad5f7bd1ad01c3a52c4a79518ccd5414d72e1ca03b8ccdf",
  "https://www.city.shinjuku.lg.jp/content/000448434.pdf":
    "fd7898eb8ef9cc9ecf7c59845dbb222410f7dce8bb5e325a3130a8cf48e69845",
  "https://www.city.shinjuku.lg.jp/content/000448435.pdf":
    "0201b3be9cc0f8b8d9abf6623fabdd2b20a22d470c28c1aa925ee3c4b0fdf4c8",
  "https://www.city.shinjuku.lg.jp/content/000447774.pdf":
    "1dc3eaffcafb1b1c9e139e823182dc80dc0755624813ca87d8b274d15f5b6624",
  "https://www.city.shinjuku.lg.jp/content/000452334.pdf":
    "22ba4f49b18c96bd1fa26241606257c05477f38e25ac46d6f8e4f416a2cedbf2",
  // HTML は区が更新すると変わる。2026-10-04 に取得した時点の値。
  [R8_1_DECISIONS_URL]:
    "7c2b6f68db1b433b860b35d176b4dd9211e78582ec9de718fcfefe68b22d896a",
};

/** 全議案共通の標準テンプレート（AGENTS.md「議案解説・コンテンツ作成ルール」）の H2 見出し。 */
const STANDARD_ORDINANCE_HEADINGS = {
  easy: [
    "この議案は 何ですか",
    "何を 変えますか（何を 足しますか）",
    "いつから 始まりますか",
    "この議案は どうなりましたか",
    "わからない こと",
  ],
  normal: [
    "どういう仕組みの話か",
    "何が変わるのか（主な変更点）",
    "いつから始まるのか",
    "この議案のゆくえ",
    "分からないこと",
  ],
  hard: [
    "1. 議案の基本情報",
    "2. 改め文・条文の内容",
    "3. 概要資料が示す改正の位置づけ",
    "4. 施行期日と経過措置",
    "5. 資料から読み取れない事項",
    "6. 一次資料一覧",
  ],
} as const;

function h2Headings(content: string): string[] {
  return content
    .split("\n")
    .filter((line) => line.startsWith("## "))
    .map((line) => line.slice(3).trim());
}

describe("令和8年第1回定例会 条例案 Group A 10件の主張台帳の構造", () => {
  // 実装計画（implementation_plan.md）の「主な内容・改正対象」欄は一次資料と違う内容を多く含んでいたため、
  // 台帳は一次資料の抽出テキストと機械照合して作っている。
  const rows = readLedger(R8_1_ORDINANCES_A_CLAIM_LEDGER_PATH);
  const numbers = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
  const keys = new Set(
    numbers.map((itemNumber) =>
      buildR8_1ItemKey({ itemType: "gian", itemNumber })
    )
  );
  const keyOf = (n: number) =>
    buildR8_1ItemKey({ itemType: "gian", itemNumber: n });
  const contentsOf = (n: number) =>
    billContentsWithBillSlug.filter((c) => c.bill_slug === keyOf(n));
  // 「議案の概要と審議結果」の採決結果行の賛否（列の並び: 自参ク 公明 共産 新宿会 民無ク 維新 現役 れいわ）。
  const votePattern = (n: number) => (n === 17 ? "○○×○○○○○" : "○○○○○○○○");
  const fullText: Record<number, string> = {
    10: "000448426",
    11: "000448427",
    12: "000448428",
    13: "000448429",
    14: "000448430",
    15: "000448431",
    16: "000448432",
    17: "000448433",
    18: "000448434",
    19: "000448435",
  };

  it("条例案10件だけを指し、インベントリで公開・レビュー済み・原案可決になっている", () => {
    expect([...new Set(rows.map((r) => r.item_key))].sort()).toEqual(
      [...keys].sort()
    );

    const items = r8FirstSessionItems.filter((item) =>
      keys.has(buildR8_1ItemKey(item))
    );
    expect(items).toHaveLength(10);
    for (const item of items) {
      expect(item.hasPublishableContent, item.officialLabel).toBe(true);
      expect(item.reviewCompleted, item.officialLabel).toBe(true);
      expect(item.decision, item.officialLabel).toBe("原案可決");
    }
  });

  it("判定はすべて supported である（出典に記載がない事項は事実主張として台帳に載せない）", () => {
    expect([...new Set(rows.map((r) => r.verdict))]).toEqual(["supported"]);
  });

  it("各変種に supported の審議状況の行があり、30変種すべてが title / summary / content の行を持つ", () => {
    const statusKeys = new Set<string>();
    const byVariant = new Map<string, Set<string>>();
    for (const r of rows) {
      const key = `${r.item_key}:${r.difficulty}`;
      const fields = byVariant.get(key) ?? new Set<string>();
      fields.add(r.content_field);
      byVariant.set(key, fields);
      if (r.page_or_section.startsWith("審議状況")) statusKeys.add(key);
    }

    expect(statusKeys.size).toBe(30);
    expect(byVariant.size).toBe(30);
    const incomplete = [...byVariant.entries()]
      .filter(([, fields]) =>
        ["title", "summary", "content"].some((f) => !fields.has(f))
      )
      .map(([key]) => key)
      .sort();
    expect(incomplete).toEqual([]);
  });

  it("claim_id が一意で、主張・出典・ハッシュ・位置・引用がいずれも空でない", () => {
    const ids = rows.map((r) => r.claim_id);
    expect(new Set(ids).size).toBe(ids.length);

    const incomplete = rows
      .filter(
        (r) =>
          !r.final_claim ||
          !r.source_url ||
          !/^[0-9a-f]{64}$/.test(r.source_sha256) ||
          !r.page_or_section ||
          !r.evidence_excerpt
      )
      .map((r) => r.claim_id);

    expect(incomplete).toEqual([]);
  });

  it("出典は条例案の一次資料・議決結果ページ・3月24日の会議録だけで、URL ごとの sha256 は1つ（資料は取得時の値と一致）", () => {
    const shaByUrl = new Map<string, Set<string>>();
    for (const r of rows) {
      const shas = shaByUrl.get(r.source_url) ?? new Set<string>();
      shas.add(r.source_sha256);
      shaByUrl.set(r.source_url, shas);
    }

    for (const [url, shas] of shaByUrl) {
      expect([...shas], url).toHaveLength(1);
      if (MINUTE_VIEW_URL_3_24.test(url)) continue;
      expect([...shas], url).toEqual([R8_1_ORDINANCES_A_SOURCE_SHA256[url]]);
    }
  });

  it("各議案の改め文・附則は、その議案の全文PDFを根拠にしている", () => {
    for (const n of numbers) {
      const key = keyOf(n);
      const fullRows = rows.filter(
        (r) =>
          r.item_key === key &&
          r.source_url ===
            `https://www.city.shinjuku.lg.jp/content/${fullText[n]}.pdf`
      );
      expect(fullRows.length, key).toBeGreaterThanOrEqual(10);
      expect(
        fullRows.some((r) => r.page_or_section === "附則（施行期日）"),
        key
      ).toBe(true);
    }
  });

  it("会派別の賛否は概要PDFの採決結果行を根拠にし、列の並びの賛否と一致する", () => {
    for (const n of numbers) {
      const key = keyOf(n);
      const voteRows = rows.filter(
        (r) =>
          r.item_key === key &&
          r.page_or_section === "審議状況（議案の概要と審議結果の採決結果行）"
      );

      expect(voteRows.length, key).toBeGreaterThanOrEqual(3);
      for (const r of voteRows) {
        expect(r.source_url, r.claim_id).toBe(R8_1_COUNCIL_RESULTS_PDF);
        expect(r.evidence_excerpt, r.claim_id).toContain(
          `${votePattern(n)}可決`
        );
      }
    }
  });

  it("採決方法は第17号議案だけが起立（少数意見の報告あり）、ほかの9件は異議なしで、会議録の発言を引く", () => {
    for (const n of numbers) {
      const key = keyOf(n);
      const resultRows = rows.filter(
        (r) =>
          r.item_key === key &&
          r.page_or_section === "審議状況（本会議 3月24日 議長）" &&
          r.evidence_excerpt.includes("本案は")
      );

      expect(resultRows.length, key).toBeGreaterThanOrEqual(1);
      for (const r of resultRows) {
        expect(MINUTE_VIEW_URL_3_24.test(r.source_url), r.claim_id).toBe(true);
        expect(
          r.evidence_excerpt.startsWith(
            n === 17 ? "起立多数と認めます" : "異議なしと認めます"
          ),
          r.claim_id
        ).toBe(true);
      }
    }
  });

  it("議決の日付は10件とも3月24日（会議録の第4日第4号）で、本文もその日を本会議の日として書いている", () => {
    for (const c of billContentsWithBillSlug.filter((c) =>
      keys.has(c.bill_slug)
    )) {
      const label = `${c.bill_slug}:${c.difficulty_level}`;
      const text = `${c.summary}\n${c.content}`;
      expect(text, label).toContain("3月24日");
      for (const m of text.matchAll(/(\d+月\d+日)の\s*本会議/g)) {
        expect(m[1], label).toBe("3月24日");
      }
    }
  });

  it("30変種すべてが標準テンプレート（AGENTS.md）の見出し構成と順序のとおりで、わからないことの節が最後の説明節として置かれている", () => {
    for (const n of numbers) {
      const contents = contentsOf(n);
      expect(contents.map((c) => c.difficulty_level).sort(), keyOf(n)).toEqual([
        "easy",
        "hard",
        "normal",
      ]);
      for (const c of contents) {
        const level = c.difficulty_level as "easy" | "normal" | "hard";
        const headings = h2Headings(c.content);
        const expected = STANDARD_ORDINANCE_HEADINGS[level];
        // 議決の節（easy: どうなりましたか、normal: ゆくえ）は、わからないことの直前に置く。
        expect(headings, `${c.bill_slug}:${level}`).toEqual([...expected]);
      }
    }
  });

  it("わからないこと・資料から読み取れない事項の節に、1件以上の項目がある", () => {
    for (const n of numbers) {
      for (const c of contentsOf(n)) {
        const unknownHeading = {
          easy: "## わからない こと",
          normal: "## 分からないこと",
          hard: "## 5. 資料から読み取れない事項",
        }[c.difficulty_level as "easy" | "normal" | "hard"];
        const start = c.content.indexOf(unknownHeading);
        expect(start, `${c.bill_slug}:${c.difficulty_level}`).toBeGreaterThan(
          -1
        );
        const after = c.content.slice(start + unknownHeading.length);
        const section = after.split(/\n## /)[0];
        expect(
          [...section.matchAll(/^- /gm)].length,
          `${c.bill_slug}:${c.difficulty_level}`
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("第17号の資料限界は、曖昧な『本文』ではなく本則第11条第1項を未収録箇所として示す", () => {
    for (const c of contentsOf(17)) {
      const label = `${c.bill_slug}:${c.difficulty_level}`;
      const unknownHeading = {
        easy: "## わからない こと",
        normal: "## 分からないこと",
        hard: "## 5. 資料から読み取れない事項",
      }[c.difficulty_level as "easy" | "normal" | "hard"];
      const section = c.content
        .slice(c.content.indexOf(unknownHeading) + unknownHeading.length)
        .split(/\n## /)[0]
        .replaceAll(" ", "");

      expect(section, label).toMatch(/本則(?:の)?第11条第1項/);
      expect(section, label).not.toContain("本文の第11条");
    }
  });

  it("hard の一次資料一覧のsha256は、台帳に記録した取得時のsha256と一致する", () => {
    for (const n of numbers) {
      const hard = contentsOf(n).find((c) => c.difficulty_level === "hard");
      expect(hard, keyOf(n)).toBeDefined();
      const tableRows = [
        ...(hard?.content ?? "").matchAll(
          /^\| [^|]+ \| (https?:\/\/[^\s|]+) \| ([0-9a-f]{64}) \|$/gm
        ),
      ];
      // 全文PDF・概要PDF・審議結果PDF・議決結果ページ・会議録の発言
      expect(tableRows.length, keyOf(n)).toBeGreaterThanOrEqual(6);
      for (const [, url, sha] of tableRows) {
        const ledgerShas = new Set(
          rows.filter((r) => r.source_url === url).map((r) => r.source_sha256)
        );
        expect([...ledgerShas], `${keyOf(n)} ${url}`).toEqual([sha]);
      }
    }
  });

  it("第17号議案だけが反対会派を挙げ、少数意見は「述べた」調で書かれ、評価語を持ち込んでいない", () => {
    for (const n of numbers) {
      for (const c of contentsOf(n)) {
        const label = `${c.bill_slug}:${c.difficulty_level}`;
        const text = `${c.summary}\n${c.content}`;
        if (n === 17) {
          expect(text, label).toContain("日本共産党新宿区議会議員団");
          expect(text, label).not.toContain("ひどい");
          expect(text, label).not.toContain("なりふり構わない");
        } else {
          expect(text, label).not.toContain("反対");
        }
      }
    }
    const hard17 = contentsOf(17).find((c) => c.difficulty_level === "hard");
    // 「620数人」は発言者が「とのことです」と述べた数であり、区の資料の数ではない。
    expect(hard17?.content).toContain("「620数人いるとのことです」と述べた");
    for (const c of contentsOf(17).filter(
      (c) => c.difficulty_level !== "hard"
    )) {
      expect(c.content, `${c.bill_slug}:${c.difficulty_level}`).not.toContain(
        "620"
      );
    }
  });

  it("実装計画の誤った内容（押印・指定管理・減免・職員配置・DV支援措置）を本文に書いていない", () => {
    for (const n of numbers) {
      for (const c of contentsOf(n)) {
        const text = `${c.title}\n${c.summary}\n${c.content}`;
        for (const wrong of [
          "押印",
          "指定管理",
          "減免",
          "職員配置",
          "支援措置",
        ]) {
          expect(text, `${c.bill_slug}:${c.difficulty_level}`).not.toContain(
            wrong
          );
        }
      }
    }
  });

  it("引用条項の整理だけの議案（第15・19号）は、引用先の法令名を本文が断定していない", () => {
    const f15 = contentsOf(15).find((c) => c.difficulty_level === "hard");
    const f19 = contentsOf(19).find((c) => c.difficulty_level === "hard");
    expect(f15?.content).toContain("改め文には法令名が記載されていない");
    expect(f19?.content).toContain("改め文には法令名が記載されていない");
  });

  it("施行日が規則委任・公布日の議案は、日付を断定していない（第15号は公布の日、第16号は規則で定める日）", () => {
    for (const c of contentsOf(15)) {
      expect(c.content, c.difficulty_level).not.toMatch(/令和8年\d+月\d+日から施行/);
    }
    for (const c of contentsOf(16)) {
      expect(c.content, c.difficulty_level).toContain("規則");
    }
  });

  it("本文に出てくる出典URLはすべて台帳に載っている", () => {
    const ledgerUrls = new Set(rows.map((r) => r.source_url));
    const missing = new Set<string>();

    for (const content of billContentsWithBillSlug) {
      if (!keys.has(content.bill_slug)) continue;
      const text = `${content.title}\n${content.summary}\n${content.content}`;
      for (const url of text.match(/https?:\/\/[^\s|)]+/g) ?? []) {
        if (!ledgerUrls.has(url)) missing.add(url);
      }
    }

    expect([...missing].sort()).toEqual([]);
  });
});

/** 条例案 Group B 10件の出典URLと、取得時点の sha256。会議録は発言ごとに別のURLで、sha256 は API が返す body の値。 */
const R8_1_ORDINANCES_B_SOURCE_SHA256: Record<string, string> = {
  "https://www.city.shinjuku.lg.jp/content/000448437.pdf":
    "f8e5a173c55e8c0b77fdd439fd4ec8354a5e539dd994a105fc5cdba025db417a",
  "https://www.city.shinjuku.lg.jp/content/000448438.pdf":
    "36ade53c93f48f69ed52c68f21f773a3cb2ec22c42195a113bde941ef1a15c7d",
  "https://www.city.shinjuku.lg.jp/content/000448439.pdf":
    "21edf8a5015b9c4a8ef453811539e2b8e7d1bd6d22adea5c996f41cedaf85026",
  "https://www.city.shinjuku.lg.jp/content/000448440.pdf":
    "b6261e96de29eed7bc9ed12b467ba8a6aa616849ecc8cb5d5b8c01952594b30c",
  "https://www.city.shinjuku.lg.jp/content/000448441.pdf":
    "3148fa0c3f33d0a9ad6a6a5a45d0cd7be43150b2fdd6c247c0b4596213dd1133",
  "https://www.city.shinjuku.lg.jp/content/000448442.pdf":
    "8877a73ddb1c0b5dcd7790a7328e7f867702c9774048a24b415003dbef0dc046",
  "https://www.city.shinjuku.lg.jp/content/000448443.pdf":
    "1ac582a3a4c40a2cf047489891a4841dc1e2916900cd1b32df1a4441ed4b098b",
  "https://www.city.shinjuku.lg.jp/content/000448444.pdf":
    "58455d19f06d67df93980638de711e34c59cdcb61e16ef5d7d643630b3e62950",
  "https://www.city.shinjuku.lg.jp/content/000448445.pdf":
    "fa6a5e98d5a03007d771bc34e055aa418ea9b490daa44f4bb97f6036663353d2",
  "https://www.city.shinjuku.lg.jp/content/000448446.pdf":
    "dda18586b96c0282fdb7e80ae645695f710588a20c96fad09742c3a811f4ca39",
  "https://www.city.shinjuku.lg.jp/content/000447774.pdf":
    "1dc3eaffcafb1b1c9e139e823182dc80dc0755624813ca87d8b274d15f5b6624",
  "https://www.city.shinjuku.lg.jp/content/000452334.pdf":
    "22ba4f49b18c96bd1fa26241606257c05477f38e25ac46d6f8e4f416a2cedbf2",
  // HTML は区が更新すると変わる。2026-10-04 に取得した時点の値。
  [R8_1_DECISIONS_URL]:
    "7c2b6f68db1b433b860b35d176b4dd9211e78582ec9de718fcfefe68b22d896a",
};

/** 本会議 2月17日（schedule 2）の会議録の発言。第21号議案は追加日程第1として、この日に採決された。 */
const MINUTE_VIEW_URL_2_17 =
  /^https:\/\/ssp\.kaigiroku\.net\/tenant\/shinjuku\/MinuteView\.html\?council_id=3163&schedule_id=2&minute_id=(\d+)$/;

describe("令和8年第1回定例会 条例案 Group B 10件の主張台帳の構造", () => {
  // 実装計画（implementation_plan.md）は10件とも3月24日に採決されたとしていたが、
  // 第21号議案だけは2月17日（第1日）に追加日程で採決されている。台帳は会議録と機械照合して作っている。
  const rows = readLedger(R8_1_ORDINANCES_B_CLAIM_LEDGER_PATH);
  const numbers = [21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
  const keys = new Set(
    numbers.map((itemNumber) =>
      buildR8_1ItemKey({ itemType: "gian", itemNumber })
    )
  );
  const keyOf = (n: number) =>
    buildR8_1ItemKey({ itemType: "gian", itemNumber: n });
  const contentsOf = (n: number) =>
    billContentsWithBillSlug.filter((c) => c.bill_slug === keyOf(n));
  /** 本会議で採決した日（第21号議案は2月17日、ほかは3月24日）。 */
  const votedDay = (n: number) => (n === 21 ? "2月17日" : "3月24日");
  const minuteUrlOf = (n: number) =>
    n === 21 ? MINUTE_VIEW_URL_2_17 : MINUTE_VIEW_URL_3_24;
  const fullText: Record<number, string> = {
    21: "000448437",
    22: "000448438",
    23: "000448439",
    24: "000448440",
    25: "000448441",
    26: "000448442",
    27: "000448443",
    28: "000448444",
    29: "000448445",
    30: "000448446",
  };
  const unknownHeadingOf = (level: string) =>
    ({
      easy: "## わからない こと",
      normal: "## 分からないこと",
      hard: "## 5. 資料から読み取れない事項",
    })[level as "easy" | "normal" | "hard"];

  it("条例案10件だけを指し、インベントリで公開・レビュー済み・原案可決になっている", () => {
    expect([...new Set(rows.map((r) => r.item_key))].sort()).toEqual(
      [...keys].sort()
    );

    const items = r8FirstSessionItems.filter((item) =>
      keys.has(buildR8_1ItemKey(item))
    );
    expect(items).toHaveLength(10);
    for (const item of items) {
      expect(item.hasPublishableContent, item.officialLabel).toBe(true);
      expect(item.reviewCompleted, item.officialLabel).toBe(true);
      expect(item.decision, item.officialLabel).toBe("原案可決");
    }
  });

  it("判定はすべて supported である（出典に記載がない事項は事実主張として台帳に載せない）", () => {
    expect([...new Set(rows.map((r) => r.verdict))]).toEqual(["supported"]);
  });

  it("各変種に supported の審議状況の行があり、30変種すべてが title / summary / content の行を持つ", () => {
    const statusKeys = new Set<string>();
    const byVariant = new Map<string, Set<string>>();
    for (const r of rows) {
      const key = `${r.item_key}:${r.difficulty}`;
      const fields = byVariant.get(key) ?? new Set<string>();
      fields.add(r.content_field);
      byVariant.set(key, fields);
      if (r.page_or_section.startsWith("審議状況")) statusKeys.add(key);
    }

    expect(statusKeys.size).toBe(30);
    expect(byVariant.size).toBe(30);
    const incomplete = [...byVariant.entries()]
      .filter(([, fields]) =>
        ["title", "summary", "content"].some((f) => !fields.has(f))
      )
      .map(([key]) => key)
      .sort();
    expect(incomplete).toEqual([]);
  });

  it("claim_id が一意で、主張・出典・ハッシュ・位置・引用がいずれも空でない", () => {
    const ids = rows.map((r) => r.claim_id);
    expect(new Set(ids).size).toBe(ids.length);

    const incomplete = rows
      .filter(
        (r) =>
          !r.final_claim ||
          !r.source_url ||
          !/^[0-9a-f]{64}$/.test(r.source_sha256) ||
          !r.page_or_section ||
          !r.evidence_excerpt
      )
      .map((r) => r.claim_id);

    expect(incomplete).toEqual([]);
  });

  it("出典は条例案の一次資料・議決結果ページ・本会議（2月17日・3月24日）の会議録だけで、URL ごとの sha256 は1つ（資料は取得時の値と一致）", () => {
    const shaByUrl = new Map<string, Set<string>>();
    for (const r of rows) {
      const shas = shaByUrl.get(r.source_url) ?? new Set<string>();
      shas.add(r.source_sha256);
      shaByUrl.set(r.source_url, shas);
    }

    for (const [url, shas] of shaByUrl) {
      expect([...shas], url).toHaveLength(1);
      if (MINUTE_VIEW_URL_3_24.test(url) || MINUTE_VIEW_URL_2_17.test(url)) {
        continue;
      }
      expect([...shas], url).toEqual([R8_1_ORDINANCES_B_SOURCE_SHA256[url]]);
    }
  });

  it("各議案の改め文・附則は、その議案の全文PDFを根拠にしている", () => {
    for (const n of numbers) {
      const key = keyOf(n);
      const fullRows = rows.filter(
        (r) =>
          r.item_key === key &&
          r.source_url ===
            `https://www.city.shinjuku.lg.jp/content/${fullText[n]}.pdf`
      );
      expect(fullRows.length, key).toBeGreaterThanOrEqual(10);
      expect(
        fullRows.some((r) => r.page_or_section === "附則（施行期日）"),
        key
      ).toBe(true);
    }
  });

  it("会派別の賛否は10件とも全8会派賛成で、概要PDFの採決結果行を根拠にする", () => {
    for (const n of numbers) {
      const key = keyOf(n);
      const voteRows = rows.filter(
        (r) =>
          r.item_key === key &&
          r.page_or_section === "審議状況（議案の概要と審議結果の採決結果行）"
      );

      expect(voteRows.length, key).toBeGreaterThanOrEqual(3);
      for (const r of voteRows) {
        expect(r.source_url, r.claim_id).toBe(R8_1_COUNCIL_RESULTS_PDF);
        expect(r.evidence_excerpt, r.claim_id).toContain("○○○○○○○○可決");
      }
    }
  });

  it("採決方法は10件とも異議なしで、会議録の発言を引く（第21号議案は2月17日、ほかは3月24日の会議録）", () => {
    for (const n of numbers) {
      const key = keyOf(n);
      const resultRows = rows.filter(
        (r) =>
          r.item_key === key &&
          r.page_or_section === `審議状況（本会議 ${votedDay(n)} 議長）` &&
          r.evidence_excerpt.includes("本案は")
      );

      expect(resultRows.length, key).toBeGreaterThanOrEqual(1);
      for (const r of resultRows) {
        expect(minuteUrlOf(n).test(r.source_url), r.claim_id).toBe(true);
        expect(r.evidence_excerpt.startsWith("異議なしと認めます"), r.claim_id).toBe(
          true
        );
      }
    }
  });

  it("本会議の日付は、第21号議案が2月17日、ほかの9件が3月24日で、本文もその日を本会議の日として書いている", () => {
    for (const n of numbers) {
      for (const c of contentsOf(n)) {
        const label = `${c.bill_slug}:${c.difficulty_level}`;
        const text = `${c.summary}\n${c.content}`;
        expect(text, label).toContain(votedDay(n));
        for (const m of text.matchAll(/(\d+月\d+日)の\s*本会議/g)) {
          expect(m[1], label).toBe(votedDay(n));
        }
      }
    }
  });

  it("第21号議案は3月24日に採決されていない（3月24日は会期末としてだけ現れる）", () => {
    // 実装計画の「全件3月24日採決」を誤って持ち込まないための回帰テスト。
    for (const c of contentsOf(21)) {
      const label = `${c.bill_slug}:${c.difficulty_level}`;
      for (const line of c.content.split("\n")) {
        if (!line.includes("3月24日")) continue;
        expect(line, label).toMatch(/会期/);
      }
      expect(c.content, label).toContain("2月17日");
    }
    const voteRows = rows.filter(
      (r) =>
        r.item_key === keyOf(21) &&
        r.page_or_section.startsWith("審議状況（本会議")
    );
    expect(voteRows.length).toBeGreaterThan(0);
    for (const r of voteRows) {
      expect(MINUTE_VIEW_URL_2_17.test(r.source_url), r.claim_id).toBe(true);
    }
  });

  it("30変種すべてが標準テンプレート（AGENTS.md）の見出し構成と順序のとおりで、わからないことの節が最後の説明節として置かれている", () => {
    for (const n of numbers) {
      const contents = contentsOf(n);
      expect(contents.map((c) => c.difficulty_level).sort(), keyOf(n)).toEqual([
        "easy",
        "hard",
        "normal",
      ]);
      for (const c of contents) {
        const level = c.difficulty_level as "easy" | "normal" | "hard";
        const headings = h2Headings(c.content);
        const expected = STANDARD_ORDINANCE_HEADINGS[level];
        expect(headings, `${c.bill_slug}:${level}`).toEqual([...expected]);
      }
    }
  });

  it("わからないこと・資料から読み取れない事項の節に、2件以上の項目がある", () => {
    for (const n of numbers) {
      for (const c of contentsOf(n)) {
        const heading = unknownHeadingOf(c.difficulty_level);
        const start = c.content.indexOf(heading);
        expect(start, `${c.bill_slug}:${c.difficulty_level}`).toBeGreaterThan(
          -1
        );
        const after = c.content.slice(start + heading.length);
        const section = after.split(/\n## /)[0];
        expect(
          [...section.matchAll(/^- /gm)].length,
          `${c.bill_slug}:${c.difficulty_level}`
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("hard の一次資料一覧のsha256は、台帳に記録した取得時のsha256と一致する", () => {
    for (const n of numbers) {
      const hard = contentsOf(n).find((c) => c.difficulty_level === "hard");
      expect(hard, keyOf(n)).toBeDefined();
      const tableRows = [
        ...(hard?.content ?? "").matchAll(
          /^\| [^|]+ \| (https?:\/\/[^\s|]+) \| ([0-9a-f]{64}) \|$/gm
        ),
      ];
      // 全文PDF・概要PDF・審議結果PDF・議決結果ページ・会議録の発言2件
      expect(tableRows.length, keyOf(n)).toBeGreaterThanOrEqual(6);
      for (const [, url, sha] of tableRows) {
        const ledgerShas = new Set(
          rows.filter((r) => r.source_url === url).map((r) => r.source_sha256)
        );
        expect([...ledgerShas], `${keyOf(n)} ${url}`).toEqual([sha]);
      }
    }
  });

  it("10件とも全会派が賛成した議案なので、本文に反対会派を書かない", () => {
    for (const n of numbers) {
      for (const c of contentsOf(n)) {
        const text = `${c.summary}\n${c.content}`;
        expect(text, `${c.bill_slug}:${c.difficulty_level}`).not.toContain("反対");
      }
    }
  });

  it("施行日が法律の施行日との遅い方・公布の日の議案は、日付を断定していない（第22号は遅い方の日、第28号は公布の日）", () => {
    for (const c of contentsOf(22)) {
      expect(c.content, c.difficulty_level).not.toMatch(
        /令和8年\d+月\d+日から施行|2026年（令和8年）\d+月\d+日（.）から 始まります/
      );
    }
    expect(
      contentsOf(22).find((c) => c.difficulty_level === "normal")?.content
    ).toContain("いずれか遅い日");
    expect(
      contentsOf(22).find((c) => c.difficulty_level === "hard")?.content
    ).toContain("いずれか遅い日");
    expect(
      contentsOf(22).find((c) => c.difficulty_level === "easy")?.content
    ).toContain("あとの 日");
    for (const c of contentsOf(28)) {
      expect(c.content, c.difficulty_level).not.toMatch(
        /令和8年\d+月\d+日から施行|2026年（令和8年）\d+月\d+日（.）から 始まります/
      );
      expect(c.content, c.difficulty_level).toMatch(/公布の ?日/);
    }
  });

  it("第25号議案は施行日が2段階（令和8年4月1日と、第2条の10月1日）であることを全難易度で書いている", () => {
    for (const c of contentsOf(25)) {
      if (c.difficulty_level === "easy") {
        expect(c.content).toContain("2026年（令和8年）4月1日（水）");
        expect(c.content).toContain("2026年（令和8年）10月1日（木）");
      } else {
        expect(c.content, c.difficulty_level).toContain("令和8年4月1日");
        expect(c.content, c.difficulty_level).toContain("10月1日");
      }
    }
  });

  it("第23号議案の『無料』は、全文PDFではなく概要PDF・審議結果PDFを根拠にしている", () => {
    // 全文PDFの改め文は附則第4項の日付を改めるだけで、無料とは書かれていない。
    const freeRows = rows.filter(
      (r) => r.item_key === keyOf(23) && r.final_claim.includes("無料")
    );
    expect(freeRows.length).toBeGreaterThan(0);
    for (const r of freeRows) {
      expect(
        [
          "https://www.city.shinjuku.lg.jp/content/000447774.pdf",
          R8_1_COUNCIL_RESULTS_PDF,
        ],
        r.claim_id
      ).toContain(r.source_url);
    }
    for (const c of contentsOf(23)) {
      expect(c.content, c.difficulty_level).toMatch(/令和9年3月31日|2027年（令和9年）3月31日（水）/);
    }
  });

  it("条例番号の欄が仮の記載だった議案（第26号）は、本文が条例番号を書いていない", () => {
    for (const c of contentsOf(26)) {
      expect(c.content, c.difficulty_level).not.toMatch(/新宿区条例 ?第2号/);
    }
  });

  it("第28号議案は、廃止する旧条例（平成6年新宿区条例第48号）を全難易度で書いている", () => {
    for (const c of contentsOf(28)) {
      expect(c.content, c.difficulty_level).toContain("中高層階住居専用地区内における建築物の制限に関する条例");
      expect(c.content, c.difficulty_level).toMatch(/平成6年 ?新宿区条例 ?第48号/);
    }
  });

  it("本文に出てくる出典URLはすべて台帳に載っている", () => {
    const ledgerUrls = new Set(rows.map((r) => r.source_url));
    const missing = new Set<string>();

    for (const content of billContentsWithBillSlug) {
      if (!keys.has(content.bill_slug)) continue;
      const text = `${content.title}\n${content.summary}\n${content.content}`;
      for (const url of text.match(/https?:\/\/[^\s|)]+/g) ?? []) {
        if (!ledgerUrls.has(url)) missing.add(url);
      }
    }

    expect([...missing].sort()).toEqual([]);
  });
});

/** 条例案 Group C 7件の出典URLと、取得時点の sha256。会議録は発言ごとに別のURLで、sha256 は API が返す body の値。 */
const R8_1_ORDINANCES_C_SOURCE_SHA256: Record<string, string> = {
  "https://www.city.shinjuku.lg.jp/content/000448448.pdf":
    "1884761de72a445f9375201f331f7629fdfb5c3b04fac29b236f9777528a03ba",
  "https://www.city.shinjuku.lg.jp/content/000448421.pdf":
    "8f6fcda98fbdebdf758773b58078dd16de90c6d893233a1b6f8d382a3c076b6c",
  "https://www.city.shinjuku.lg.jp/content/000448422.pdf":
    "a6bf4741a153791c61a4fb5e7a2b35175d59fdb41d6d811309df9c53598dd3dd",
  "https://www.city.shinjuku.lg.jp/content/000448423.pdf":
    "70059518eee6b5fadccf39926a14300ad8e636ff161237c56619dc11937c90cd",
  "https://www.city.shinjuku.lg.jp/content/000448424.pdf":
    "8aaed1c405554591ff01d7b83ac1d3d66ee97dea599c3a720d635a9f68c8cad2",
  "https://www.city.shinjuku.lg.jp/content/000448425.pdf":
    "d91d4b8cf65895b76e438ecf93c37f6678899d90fcb22c1522c2db507602852b",
  "https://www.city.shinjuku.lg.jp/content/000451614.pdf":
    "a24b0555a1d4d0150686d1205bf1b6be467b484629ddaed70dca3cf6b8cb1cbc",
  "https://www.city.shinjuku.lg.jp/content/000447774.pdf":
    "1dc3eaffcafb1b1c9e139e823182dc80dc0755624813ca87d8b274d15f5b6624",
  "https://www.city.shinjuku.lg.jp/content/000448541.pdf":
    "0696b0f3f72941906bde4f4a43e83ec821fadab4f0507739a78cee1e0ca8f295",
  "https://www.city.shinjuku.lg.jp/content/000450970.pdf":
    "86bc683ffe2891e9c7ba6347e8ef0ebb4e5e3108fc38232e79b5cbc715a92dda",
  "https://www.city.shinjuku.lg.jp/content/000452334.pdf":
    "22ba4f49b18c96bd1fa26241606257c05477f38e25ac46d6f8e4f416a2cedbf2",
  // HTML は区が更新すると変わる。2026-10-04 に取得した時点の値。
  [R8_1_DECISIONS_URL]:
    "7c2b6f68db1b433b860b35d176b4dd9211e78582ec9de718fcfefe68b22d896a",
};

/** 本会議 2月25日（schedule 4、第3日第3号）の会議録の発言。承認第1号と第32〜36号議案は、この日に区長が提案を説明した。 */
const MINUTE_VIEW_URL_2_25 =
  /^https:\/\/ssp\.kaigiroku\.net\/tenant\/shinjuku\/MinuteView\.html\?council_id=3163&schedule_id=4&minute_id=(\d+)$/;

describe("令和8年第1回定例会 条例案 Group C 7件の主張台帳の構造", () => {
  // 実装計画（implementation_plan.md）は7件の採決日を2月17日または3月24日としていたが、
  // 会議録を確かめると7件とも3月24日（第4日）に採決されている。
  // 第41号議案は提出日も3月24日で、起立多数で可決された（ほかの6件の提出日は2月17日、採決は異議なし）。
  const rows = readLedger(R8_1_ORDINANCES_C_CLAIM_LEDGER_PATH);

  type ItemC = {
    type: "gian" | "shonin";
    number: number;
    fullText: string;
    decision: "原案可決" | "承認";
    /** 採決結果行（自参ク 公明 共産 新宿会 民無ク 維新 現役 れいわ）のマーク。 */
    votePattern: string;
    committee: string;
    method: "異議なし" | "起立多数";
  };
  const itemsC: ItemC[] = [
    {
      type: "gian",
      number: 32,
      fullText: "000448448",
      decision: "原案可決",
      votePattern: "○○○○○○○○",
      committee: "総務区民委員会",
      method: "異議なし",
    },
    {
      type: "gian",
      number: 33,
      fullText: "000448421",
      decision: "原案可決",
      votePattern: "○○○○○○○○",
      committee: "文教子ども家庭委員会",
      method: "異議なし",
    },
    {
      type: "gian",
      number: 34,
      fullText: "000448422",
      decision: "原案可決",
      votePattern: "○○○○○○○○",
      committee: "文教子ども家庭委員会",
      method: "異議なし",
    },
    {
      type: "gian",
      number: 35,
      fullText: "000448423",
      decision: "原案可決",
      votePattern: "○○○○○○○○",
      committee: "総務区民委員会",
      method: "異議なし",
    },
    {
      type: "gian",
      number: 36,
      fullText: "000448424",
      decision: "原案可決",
      votePattern: "○○○○○○○○",
      committee: "福祉健康委員会",
      method: "異議なし",
    },
    {
      type: "shonin",
      number: 1,
      fullText: "000448425",
      decision: "承認",
      votePattern: "○○○○○○○○",
      committee: "総務区民委員会",
      method: "異議なし",
    },
    {
      type: "gian",
      number: 41,
      fullText: "000451614",
      decision: "原案可決",
      votePattern: "○○×○○○○×",
      committee: "福祉健康委員会",
      method: "起立多数",
    },
  ];
  const keyOfC = (item: Pick<ItemC, "type" | "number">) =>
    buildR8_1ItemKey({ itemType: item.type, itemNumber: item.number });
  const keysC = new Set(itemsC.map(keyOfC));
  const contentsOfKey = (key: string) =>
    billContentsWithBillSlug.filter((c) => c.bill_slug === key);
  const gianKey = (n: number) =>
    buildR8_1ItemKey({ itemType: "gian", itemNumber: n });
  const unknownHeadingOf = (level: string) =>
    ({
      easy: "## わからない こと",
      normal: "## 分からないこと",
      hard: "## 5. 資料から読み取れない事項",
    })[level as "easy" | "normal" | "hard"];
  const OVERVIEW_JOREI_URL =
    "https://www.city.shinjuku.lg.jp/content/000447774.pdf";

  it("対象の7件だけを指し、インベントリで公開・レビュー済みで、議決結果が一致する（これで全48件が公開状態）", () => {
    expect([...new Set(rows.map((r) => r.item_key))].sort()).toEqual(
      [...keysC].sort()
    );

    for (const item of itemsC) {
      const found = r8FirstSessionItems.find(
        (i) => buildR8_1ItemKey(i) === keyOfC(item)
      );
      expect(found, keyOfC(item)).toBeDefined();
      expect(found?.hasPublishableContent, keyOfC(item)).toBe(true);
      expect(found?.reviewCompleted, keyOfC(item)).toBe(true);
      expect(found?.decision, keyOfC(item)).toBe(item.decision);
    }
    expect(r8FirstSessionItems).toHaveLength(48);
    expect(
      r8FirstSessionItems.filter((i) => !i.hasPublishableContent)
    ).toHaveLength(0);
    expect(r8FirstSessionItems.filter((i) => !i.reviewCompleted)).toHaveLength(
      0
    );
  });

  it("判定はすべて supported である（出典に記載がない事項は事実主張として台帳に載せない）", () => {
    expect([...new Set(rows.map((r) => r.verdict))]).toEqual(["supported"]);
  });

  it("各変種に supported の審議状況の行があり、21変種すべてが title / summary / content の行を持つ", () => {
    const statusKeys = new Set<string>();
    const byVariant = new Map<string, Set<string>>();
    for (const r of rows) {
      const key = `${r.item_key}:${r.difficulty}`;
      const fields = byVariant.get(key) ?? new Set<string>();
      fields.add(r.content_field);
      byVariant.set(key, fields);
      if (r.page_or_section.startsWith("審議状況")) statusKeys.add(key);
    }

    expect(statusKeys.size).toBe(21);
    expect(byVariant.size).toBe(21);
    const incomplete = [...byVariant.entries()]
      .filter(([, fields]) =>
        ["title", "summary", "content"].some((f) => !fields.has(f))
      )
      .map(([key]) => key)
      .sort();
    expect(incomplete).toEqual([]);
  });

  it("claim_id が一意で、主張・出典・ハッシュ・位置・引用がいずれも空でない", () => {
    const ids = rows.map((r) => r.claim_id);
    expect(new Set(ids).size).toBe(ids.length);

    const incomplete = rows
      .filter(
        (r) =>
          !r.final_claim ||
          !r.source_url ||
          !/^[0-9a-f]{64}$/.test(r.source_sha256) ||
          !r.page_or_section ||
          !r.evidence_excerpt
      )
      .map((r) => r.claim_id);

    expect(incomplete).toEqual([]);
  });

  it("出典は7件の一次資料・議決結果ページ・本会議（2月25日・3月24日）の会議録だけで、URL ごとの sha256 は1つ（資料は取得時の値と一致）", () => {
    const shaByUrl = new Map<string, Set<string>>();
    for (const r of rows) {
      const shas = shaByUrl.get(r.source_url) ?? new Set<string>();
      shas.add(r.source_sha256);
      shaByUrl.set(r.source_url, shas);
    }

    for (const [url, shas] of shaByUrl) {
      expect([...shas], url).toHaveLength(1);
      if (MINUTE_VIEW_URL_3_24.test(url) || MINUTE_VIEW_URL_2_25.test(url)) {
        continue;
      }
      expect([...shas], url).toEqual([R8_1_ORDINANCES_C_SOURCE_SHA256[url]]);
    }
  });

  it("各議案の改め文・条文は、その議案の全文PDFを根拠にしている（附則のある6件は附則も）", () => {
    for (const item of itemsC) {
      const key = keyOfC(item);
      const fullRows = rows.filter(
        (r) =>
          r.item_key === key &&
          r.source_url ===
            `https://www.city.shinjuku.lg.jp/content/${item.fullText}.pdf`
      );
      expect(fullRows.length, key).toBeGreaterThanOrEqual(8);
      if (item.type === "gian") {
        expect(
          fullRows.some((r) => r.page_or_section.startsWith("附則")),
          key
        ).toBe(true);
      }
    }
  });

  it("会派別の賛否は概要PDFの採決結果行を根拠にし、第41号議案だけ共産・れいわが反対（×）で、民無ク列の下に「1人反対」の注記がある", () => {
    for (const item of itemsC) {
      const key = keyOfC(item);
      const voteRows = rows.filter(
        (r) =>
          r.item_key === key &&
          r.page_or_section === "審議状況（議案の概要と審議結果の採決結果行）"
      );

      expect(voteRows.length, key).toBeGreaterThanOrEqual(3);
      for (const r of voteRows) {
        expect(r.source_url, r.claim_id).toBe(R8_1_COUNCIL_RESULTS_PDF);
        expect(r.evidence_excerpt, r.claim_id).toContain(
          `${item.votePattern}${item.decision === "承認" ? "承認" : "可決"}`
        );
      }

      const noteRows = rows.filter(
        (r) => r.item_key === key && r.evidence_excerpt.includes("1人反対")
      );
      if (item.number === 41 && item.type === "gian") {
        expect(noteRows.length, key).toBeGreaterThanOrEqual(3);
        for (const r of noteRows) {
          expect(r.source_url, r.claim_id).toBe(R8_1_COUNCIL_RESULTS_PDF);
          expect(r.page_or_section, r.claim_id).toContain("民無ク列の下");
        }
      } else {
        expect(noteRows, key).toHaveLength(0);
      }
    }
  });

  it("採決方法は、6件が異議なし、第41号議案が起立多数で、会議録の発言を引く", () => {
    for (const item of itemsC) {
      const key = keyOfC(item);
      const resultRows = rows.filter(
        (r) =>
          r.item_key === key &&
          r.page_or_section === "審議状況（本会議 3月24日 議長）" &&
          r.evidence_excerpt.includes("本案は")
      );

      expect(resultRows.length, key).toBeGreaterThanOrEqual(1);
      for (const r of resultRows) {
        expect(MINUTE_VIEW_URL_3_24.test(r.source_url), r.claim_id).toBe(true);
        expect(
          r.evidence_excerpt.startsWith(
            item.method === "異議なし" ? "異議なしと認めます" : "起立多数と認めます"
          ),
          r.claim_id
        ).toBe(true);
      }
      if (item.method === "起立多数") {
        const voteMethod = rows.filter(
          (r) => r.item_key === key && r.evidence_excerpt.includes("起立により採決します")
        );
        expect(voteMethod.length, key).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("承認第1号の採決は、会議録が「承認されました」と記録している", () => {
    const shonin = rows.filter(
      (r) =>
        r.item_key === keyOfC({ type: "shonin", number: 1 }) &&
        r.page_or_section === "審議状況（本会議 3月24日 議長）" &&
        r.evidence_excerpt.includes("本案は")
    );

    expect(shonin.length).toBeGreaterThanOrEqual(1);
    for (const r of shonin) {
      expect(r.evidence_excerpt, r.claim_id).toContain("承認されました");
    }
  });

  it("本会議の日付は、7件とも採決が3月24日（2月17日・2月25日は提出日・提案説明の日としてだけ現れる）", () => {
    for (const item of itemsC) {
      for (const c of contentsOfKey(keyOfC(item))) {
        const label = `${c.bill_slug}:${c.difficulty_level}`;
        const text = `${c.summary}\n${c.content}`;
        expect(text, label).toContain("3月24日");
        for (const line of c.content.split("\n")) {
          for (const m of line.matchAll(/(\d+月\d+日)の\s*本会議/g)) {
            // 2月25日の本会議は、区長が提案を説明した日。採決の日として書いてはならない。
            if (m[1] === "2月25日") {
              expect(line, label).toMatch(/説明|報告/);
            } else {
              expect(m[1], label).toBe("3月24日");
            }
          }
          if (!line.includes("2月17日")) continue;
          // 2月17日は、提出日と会期の初日としてだけ書く。
          expect(line, label).toMatch(/提出|会期/);
        }
      }
    }
    // 2月25日の本会議（schedule 4）の発言は、提案説明・付託・人事委員会の意見の行だけに使われる。
    const feb25 = rows.filter((r) =>
      r.page_or_section.startsWith("審議状況（本会議 2月25日")
    );
    expect(feb25.length).toBeGreaterThan(0);
    for (const r of feb25) {
      expect(MINUTE_VIEW_URL_2_25.test(r.source_url), r.claim_id).toBe(true);
    }
  });

  it("第41号議案は提出日が3月24日で、同日の追加日程で起立採決された（会議録5_124〜5_160の発言だけを引く）", () => {
    const key = gianKey(41);
    for (const c of contentsOfKey(key)) {
      const label = `${c.bill_slug}:${c.difficulty_level}`;
      if (c.difficulty_level === "hard") {
        expect(c.content, label).toContain("- 提出日: 令和8年3月24日");
        expect(c.content, label).not.toContain("提出日: 令和8年2月17日");
      }
      if (c.difficulty_level === "easy") {
        expect(c.content, label).toContain(
          "議案は 2026年（令和8年）3月24日（火）に 出されました。"
        );
      }
      expect(c.content, label).toMatch(/追加日程第1/);
    }
    const ids = new Set(
      rows
        .filter((r) => r.item_key === key)
        .map((r) => r.source_url.match(MINUTE_VIEW_URL_3_24)?.[1])
        .filter((id): id is string => id !== undefined)
        .map(Number)
    );
    expect(ids.size).toBeGreaterThan(5);
    for (const id of ids) {
      expect(
        id === 1 || id === 6 || (id >= 124 && id <= 160),
        `minute_id ${id}`
      ).toBe(true);
    }
  });

  it("21変種すべてが標準テンプレート（AGENTS.md）の見出し構成と順序のとおりで、7件すべて（承認第1号・第36号議案を含む）が同じ見出しである", () => {
    for (const item of itemsC) {
      const key = keyOfC(item);
      const contents = contentsOfKey(key);
      expect(contents.map((c) => c.difficulty_level).sort(), key).toEqual([
        "easy",
        "hard",
        "normal",
      ]);
      for (const c of contents) {
        const level = c.difficulty_level as "easy" | "normal" | "hard";
        const headings = h2Headings(c.content);
        const expected = STANDARD_ORDINANCE_HEADINGS[level];
        expect(headings, `${c.bill_slug}:${level}`).toEqual([...expected]);
      }
    }
  });

  it("わからないこと・資料から読み取れない事項の節に、2件以上の項目がある", () => {
    for (const item of itemsC) {
      for (const c of contentsOfKey(keyOfC(item))) {
        const heading = unknownHeadingOf(c.difficulty_level);
        const start = c.content.indexOf(heading);
        expect(start, `${c.bill_slug}:${c.difficulty_level}`).toBeGreaterThan(
          -1
        );
        const after = c.content.slice(start + heading.length);
        const section = after.split(/\n## /)[0];
        expect(
          [...section.matchAll(/^- /gm)].length,
          `${c.bill_slug}:${c.difficulty_level}`
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("hard の一次資料一覧のsha256は、台帳に記録した取得時のsha256と一致する", () => {
    for (const item of itemsC) {
      const key = keyOfC(item);
      const hard = contentsOfKey(key).find((c) => c.difficulty_level === "hard");
      expect(hard, key).toBeDefined();
      const tableRows = [
        ...(hard?.content ?? "").matchAll(
          /^\| [^|]+ \| (https?:\/\/[^\s|]+) \| ([0-9a-f]{64}) \|$/gm
        ),
      ];
      // 全文PDF・概要PDF・審議結果PDF・議決結果ページ・会議録の発言3件以上
      expect(tableRows.length, key).toBeGreaterThanOrEqual(7);
      for (const [, url, sha] of tableRows) {
        const ledgerShas = new Set(
          rows.filter((r) => r.source_url === url).map((r) => r.source_sha256)
        );
        expect([...ledgerShas], `${key} ${url}`).toEqual([sha]);
      }
    }
  });

  it("全会派が賛成した6件は、本文に反対会派を書かない", () => {
    for (const item of itemsC) {
      if (item.number === 41 && item.type === "gian") continue;
      for (const c of contentsOfKey(keyOfC(item))) {
        const text = `${c.summary}\n${c.content}`;
        expect(text, `${c.bill_slug}:${c.difficulty_level}`).not.toContain(
          "反対"
        );
      }
    }
  });

  it("第41号議案は、反対した会派を採決結果行のとおり書き、少数意見と討論の発言はすべて発言者に帰属させる", () => {
    for (const c of contentsOfKey(gianKey(41))) {
      const label = `${c.bill_slug}:${c.difficulty_level}`;
      if (c.difficulty_level !== "easy") {
        expect(c.content, label).toContain("日本共産党新宿区議会議員団");
        expect(c.content, label).toContain("れいわ新選組 新宿");
        expect(c.content, label).toContain("1人反対");
      }
      // 前納制を「外国人」と結びつけた記述は、発言者の述べた内容としてだけ書く（条文の対象は
      // 「世帯主が1月1日に日本国内に住所を有していなかった世帯」）。
      for (const line of c.content.split("\n")) {
        if (/外国人|差別/.test(line)) {
          expect(line, `${label}: ${line}`).toMatch(/述べ/);
        }
      }
      if (c.difficulty_level === "easy") {
        expect(c.content, label).toContain("賛成したのは ６つの 会派です。");
      }
    }
    // 前納の条文を「外国人」と書き換えていない。
    const ledger41 = rows.filter((r) => r.item_key === gianKey(41));
    for (const r of ledger41.filter((x) => /外国人/.test(x.final_claim))) {
      expect(r.source_url, r.claim_id).toMatch(/kaigiroku\.net/);
    }
  });

  it("第41号議案は、第19条の2第1号の割合を書かない（割合は概要資料が示す2割・5割の基準だけ）", () => {
    for (const c of contentsOfKey(gianKey(41))) {
      expect(c.content, c.difficulty_level).not.toMatch(/7割/);
    }
  });

  it("第35号議案は施行日が公布の日で、具体的な日付を断定しない", () => {
    for (const c of contentsOfKey(gianKey(35))) {
      expect(c.content, c.difficulty_level).not.toMatch(
        /令和8年\d+月\d+日から施行|2026年（令和8年）\d+月\d+日（.）から 始まります/
      );
      expect(c.content, c.difficulty_level).toMatch(/公布の ?日/);
    }
  });

  it("条例番号の欄が仮の記載だった議案（第33・34号）は、本文が条例番号を書かない", () => {
    for (const n of [33, 34]) {
      for (const c of contentsOfKey(gianKey(n))) {
        expect(c.content, c.difficulty_level).not.toMatch(
          /新宿区条例 ?第[2２]号/
        );
      }
    }
  });

  it("第33号議案の『午前5時』『午後10時』は、全文PDFではなく概要PDFを根拠にしている", () => {
    // 全文PDFの改め文は「午前0時から」を「午後10時から翌日の」に改めるだけで、午前5時とは書かれていない。
    const timeRows = rows.filter(
      (r) => r.item_key === gianKey(33) && r.final_claim.includes("午前5時")
    );
    expect(timeRows.length).toBeGreaterThan(0);
    for (const r of timeRows) {
      expect(r.source_url, r.claim_id).toBe(OVERVIEW_JOREI_URL);
    }
    for (const c of contentsOfKey(gianKey(33))) {
      expect(c.content, c.difficulty_level).toContain("午前5時");
    }
  });

  it("第34号議案は、適用日（令和8年2月1日）が施行日より前であることと、12,951円の読替えを全難易度で書いている", () => {
    for (const c of contentsOfKey(gianKey(34))) {
      expect(c.content, c.difficulty_level).toContain("12,951円");
      if (c.difficulty_level === "easy") {
        expect(c.content).toContain("2026年（令和8年）2月1日（日）");
      } else {
        expect(c.content, c.difficulty_level).toContain("令和8年2月1日");
        expect(c.content, c.difficulty_level).toContain("14,175円");
      }
    }
  });

  it("第36号議案の経費5項目と負担割合は、全文PDFではなく概要PDFを根拠にしている", () => {
    // 全文PDFの変更は附則第5項の年度と基準日を改めるだけで、経費の項目や100パーセントとは書かれていない。
    const rows36 = rows.filter(
      (r) =>
        r.item_key === gianKey(36) &&
        /審査支払手数料相当額|葬祭費相当額|100パーセント/.test(r.final_claim)
    );
    expect(rows36.length).toBeGreaterThan(0);
    for (const r of rows36) {
      expect(r.source_url, r.claim_id).toBe(OVERVIEW_JOREI_URL);
    }
  });

  it("承認第1号は議決が「承認」で、補正予算額の数値は概要資料・審議結果PDFを根拠にし、本文に原案可決と書かない", () => {
    const key = keyOfC({ type: "shonin", number: 1 });
    for (const c of contentsOfKey(key)) {
      const label = `${c.bill_slug}:${c.difficulty_level}`;
      expect(c.content, label).not.toContain("原案可決");
      expect(c.content, label).toMatch(/2億687万円|206,870/);
    }
    const amountRows = rows.filter(
      (r) => r.item_key === key && /206,870|2億687万円/.test(r.evidence_excerpt)
    );
    expect(amountRows.length).toBeGreaterThan(0);
    for (const r of amountRows) {
      expect(
        [
          "https://www.city.shinjuku.lg.jp/content/000448541.pdf",
          R8_1_COUNCIL_RESULTS_PDF,
        ],
        r.claim_id
      ).toContain(r.source_url);
    }
  });

  it("本文に出てくる出典URLはすべて台帳に載っている", () => {
    const ledgerUrls = new Set(rows.map((r) => r.source_url));
    const missing = new Set<string>();

    for (const content of billContentsWithBillSlug) {
      if (!keysC.has(content.bill_slug)) continue;
      const text = `${content.title}\n${content.summary}\n${content.content}`;
      for (const url of text.match(/https?:\/\/[^\s|)]+/g) ?? []) {
        if (!ledgerUrls.has(url)) missing.add(url);
      }
    }

    expect([...missing].sort()).toEqual([]);
  });
});

// Independent pins transcribed from each saved full-text PDF (2026-12-02).
// Do not derive these from the authored content or spec_b.py: that hides cross-wiring.
const R8_4_MANAGER_PINS = [
  {
    number: 86,
    pdf: "000471834",
    facilities: ["新宿区立新宿NPO協働推進センター"],
    operator: "街活性室・クリアソン新宿共同事業体",
    location: "東京都新宿区高田馬場四丁目36番12号",
    office: "埼玉県鴻巣市逆川一丁目2番2-502号",
    endYear: 14,
  },
  {
    number: 87,
    pdf: "000471835",
    facilities: ["新宿区立四谷地域センター"],
    operator: "四谷地域センター運営委員会",
    location: "東京都新宿区内藤町87番地",
    office: "東京都新宿区内藤町87番地新宿区立四谷地域センター内",
    endYear: 12,
  },
  {
    number: 88,
    pdf: "000471836",
    facilities: ["新宿区立牛込簞笥地域センター"],
    operator: "牛込簞笥地域センター管理運営委員会",
    location: "東京都新宿区簞笥町15番地",
    office: "東京都新宿区簞笥町15番地新宿区立牛込簞笥地域センター内",
    endYear: 12,
  },
  {
    number: 89,
    pdf: "000471843",
    facilities: ["新宿区立榎町地域センター"],
    operator: "榎町地域センター管理運営委員会",
    location: "東京都新宿区早稲田町85番地",
    office: "東京都新宿区早稲田町85番地新宿区立榎町地域センター内",
    endYear: 12,
  },
  {
    number: 90,
    pdf: "000471844",
    facilities: ["新宿区立若松地域センター"],
    operator: "若松地域センター管理運営委員会",
    location: "東京都新宿区若松町12番6号",
    office: "東京都新宿区若松町12番6号新宿区立若松地域センター内",
    endYear: 12,
  },
  {
    number: 91,
    pdf: "000471845",
    facilities: ["新宿区立大久保地域センター"],
    operator: "大久保地域センター管理運営委員会",
    location: "東京都新宿区大久保二丁目12番7号",
    office: "東京都新宿区大久保二丁目12番7号新宿区立大久保地域センター内",
    endYear: 12,
  },
  {
    number: 92,
    pdf: "000471846",
    facilities: ["新宿区立戸塚地域センター"],
    operator: "戸塚地域センター管理運営委員会",
    location: "東京都新宿区高田馬場二丁目18番1号",
    office: "東京都新宿区高田馬場二丁目18番1号新宿区立戸塚地域センター内",
    endYear: 12,
  },
  {
    number: 93,
    pdf: "000471847",
    facilities: ["新宿区立落合第一地域センター"],
    operator: "落合第一地域センター管理運営委員会",
    location: "東京都新宿区下落合四丁目6番7号",
    office: "東京都新宿区下落合四丁目6番7号新宿区立落合第一地域センター内",
    endYear: 12,
  },
  {
    number: 94,
    pdf: "000471848",
    facilities: ["新宿区立落合第二地域センター"],
    operator: "落合第二地域センター管理運営委員会",
    location: "東京都新宿区中落合四丁目17番13号",
    office: "東京都新宿区中落合四丁目17番13号新宿区立落合第二地域センター内",
    endYear: 12,
  },
  {
    number: 95,
    pdf: "000471849",
    facilities: ["新宿区立柏木地域センター"],
    operator: "柏木地域センター管理運営委員会",
    location: "東京都新宿区北新宿二丁目3番7号",
    office: "東京都新宿区北新宿二丁目3番7号新宿区立柏木地域センター内",
    endYear: 12,
  },
  {
    number: 96,
    pdf: "000471850",
    facilities: ["新宿区立角筈地域センター"],
    operator: "角筈地域センター管理運営委員会",
    location: "東京都新宿区西新宿四丁目33番7号",
    office: "東京都新宿区西新宿四丁目33番7号新宿区立角筈地域センター内",
    endYear: 12,
  },
  {
    number: 97,
    pdf: "000471851",
    facilities: ["新宿区立あゆみの家"],
    operator: "社会福祉法人新宿区障害者福祉協会",
    location: "東京都新宿区西落合一丁目30番10号",
    office: "東京都新宿区西早稲田三丁目13番15号FWビル1階",
    endYear: 14,
  },
  {
    number: 98,
    pdf: "000471852",
    facilities: ["新宿区立百人町地域交流館", "新宿区立百人町児童館"],
    operator: "株式会社ポピンズエデュケア",
    location: "東京都新宿区百人町二丁目18番21号",
    office: "東京都渋谷区広尾五丁目6番6号",
    endYear: 14,
  },
  {
    number: 99,
    pdf: "000471853",
    facilities: ["新宿区立区民ギャラリー", "新宿区立環境学習情報センター"],
    operator: "特定非営利活動法人新宿環境活動ネット",
    location: "東京都新宿区西新宿二丁目11番4号",
    office: "東京都新宿区西新宿六丁目12番7-807号",
    endYear: 14,
  },
] as const;
function r8_4FactText(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/［[^］]*］（＝[^）]*）/g, "")
    .replace(/[【】\s]/g, "");
}

const R8_4_REQUIRED_FACTS: Record<number, string[]> = {
  86: [
    "新宿区立新宿NPO協働推進センター",
    "街活性室・クリアソン新宿共同事業体",
    "東京都新宿区高田馬場四丁目36番12号",
    "埼玉県鴻巣市逆川一丁目2番2-502号",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和14年3月31日",
    "街活性室株式会社",
    "株式会社Criacao",
  ],
  87: [
    "新宿区立四谷地域センター",
    "四谷地域センター運営委員会",
    "東京都新宿区内藤町87番地",
    "東京都新宿区内藤町87番地新宿区立四谷地域センター内",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和12年3月31日",
  ],
  88: [
    "新宿区立牛込簞笥地域センター",
    "牛込簞笥地域センター管理運営委員会",
    "東京都新宿区簞笥町15番地",
    "東京都新宿区簞笥町15番地新宿区立牛込簞笥地域センター内",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和12年3月31日",
  ],
  89: [
    "新宿区立榎町地域センター",
    "榎町地域センター管理運営委員会",
    "東京都新宿区早稲田町85番地",
    "東京都新宿区早稲田町85番地新宿区立榎町地域センター内",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和12年3月31日",
  ],
  90: [
    "新宿区立若松地域センター",
    "若松地域センター管理運営委員会",
    "東京都新宿区若松町12番6号",
    "東京都新宿区若松町12番6号新宿区立若松地域センター内",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和12年3月31日",
  ],
  91: [
    "新宿区立大久保地域センター",
    "大久保地域センター管理運営委員会",
    "東京都新宿区大久保二丁目12番7号",
    "東京都新宿区大久保二丁目12番7号新宿区立大久保地域センター内",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和12年3月31日",
  ],
  92: [
    "新宿区立戸塚地域センター",
    "戸塚地域センター管理運営委員会",
    "東京都新宿区高田馬場二丁目18番1号",
    "東京都新宿区高田馬場二丁目18番1号新宿区立戸塚地域センター内",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和12年3月31日",
  ],
  93: [
    "新宿区立落合第一地域センター",
    "落合第一地域センター管理運営委員会",
    "東京都新宿区下落合四丁目6番7号",
    "東京都新宿区下落合四丁目6番7号新宿区立落合第一地域センター内",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和12年3月31日",
  ],
  94: [
    "新宿区立落合第二地域センター",
    "落合第二地域センター管理運営委員会",
    "東京都新宿区中落合四丁目17番13号",
    "東京都新宿区中落合四丁目17番13号新宿区立落合第二地域センター内",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和12年3月31日",
  ],
  95: [
    "新宿区立柏木地域センター",
    "柏木地域センター管理運営委員会",
    "東京都新宿区北新宿二丁目3番7号",
    "東京都新宿区北新宿二丁目3番7号新宿区立柏木地域センター内",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和12年3月31日",
  ],
  96: [
    "新宿区立角筈地域センター",
    "角筈地域センター管理運営委員会",
    "東京都新宿区西新宿四丁目33番7号",
    "東京都新宿区西新宿四丁目33番7号新宿区立角筈地域センター内",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和12年3月31日",
  ],
  97: [
    "新宿区立あゆみの家",
    "社会福祉法人新宿区障害者福祉協会",
    "東京都新宿区西落合一丁目30番10号",
    "東京都新宿区西早稲田三丁目13番15号FWビル1階",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和14年3月31日",
  ],
  98: [
    "新宿区立百人町地域交流館",
    "新宿区立百人町児童館",
    "株式会社ポピンズエデュケア",
    "東京都新宿区百人町二丁目18番21号",
    "東京都渋谷区広尾五丁目6番6号",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和14年3月31日",
  ],
  99: [
    "新宿区立区民ギャラリー",
    "新宿区立環境学習情報センター",
    "特定非営利活動法人新宿環境活動ネット",
    "東京都新宿区西新宿二丁目11番4号",
    "東京都新宿区西新宿六丁目12番7-807号",
    "地方自治法第244条の2第3項",
    "令和9年4月1日",
    "令和14年3月31日",
  ],

  "81": [
    "50,442千円",
    "192,740,503千円",
    "夏目漱石記念施設整備基金積立金",
    "121千円",
    "仮称早稲田南町地域ささえあい館の建設（設計等委託料）",
    "5,747千円",
    "子ども未来基金積立金",
    "321千円",
    "私立保育所整備（設計等委託料）",
    "22,592千円",
    "早稲田南町保育園分園の解体（解体設計委託料）",
    "2,268千円",
    "早稲田南町児童館の建設（設計等委託料）",
    "19,393千円",
    "寄附金",
    "442千円",
    "繰越金",
    "50,000千円",
    "仮称早稲田南町地域ささえあい館建設設計等委託",
    "16,584千円",
    "私立保育所整備設計等委託",
    "65,191千円",
    "早稲田南町保育園分園解体設計委託",
    "3,401千円",
    "早稲田南町児童館建設設計等委託",
    "55,962千円",
    "令和９年度",
    "令和10年度",
  ],
  "82": [
    "13,849千円",
    "38,350,072千円",
    "保険料還付金",
    "実績増",
    "前年度繰越金",
  ],
  "83": [
    "特定教育・保育施設及び特定地域型保育事業",
    "利用定員の設定に関する意見の具申",
    "子ども・子育て支援事業計画の策定等に関する意見の具申",
    "子ども・子育て支援に関する施策の実施状況の調査審議",
    "43人以内から45人以内",
    "3人以内から4人以内",
    "8人以内から9人以内",
    "平成27年新宿区条例第18号",
    "廃止",
    "新宿区附属機関の構成員の報酬及び費用弁償に関する条例",
    "令和9年6月22日",
    "附則第3項",
    "公布の日",
    "第3条第3項第1号・第6号",
    "委員の委嘱手続きは施行日前にも行",
  ],
  "84": [
    "46円から53円",
    "87円から100円",
    "3,200円から3,700円",
    "令和9年10月1日",
    "申込みを区長が受けた日",
    "施行日前に受けた分は旧料金",
    "施行日以後に受けた分は新料金",
    "1月を経過する日まで",
    "事業系一般廃棄物（動物の死体及びし尿を除く）",
    "一般廃棄物と併せて処理する産業廃棄物",
    "に添付するものに限",
  ],
  "85": [
    "3億5,981万円",
    "制限付一般競争入札",
    "株式会社竹村コーポレーション",
    "東京都新宿区若葉一丁目5番地15",
    "今福浩之",
    "資本金は1億円",
    "東京都新宿区四谷二丁目6番地",
    "令和8年10月19日（月）",
    "議決日の翌日",
    "本契約締結日の翌日から令和10年3月31日",
    "ＧＨＰ室外機及びＧＨＰ室内機の撤去及び新設",
    "ＰＡＣ室外機及びＰＡＣ室内機の新設",
    "全熱交換器の撤去及び新設",
    "送排風機の撤去及び新設",
    "空気清浄機の撤去及び新設",
    "加圧給水ポンプ及び増圧給水ポンプの撤去及び新設",
    "湧水排水ポンプの撤去及び新設",
    "上記に付帯する建築工事及び電気設備工事",
    "教育費・小学校費・営繕費・工事請負費",
    "子ども家庭費・子ども家庭費・子ども家庭施設費・工事請負費",
    "令和9年度債務負担行為",
  ],
  // 100〜116は各議案の全文・概要欄から固定。年度別の支給月数と日付を混同しない。
  100: [
    "令和8年度",
    "956,741千円",
    "193,697,244千円",
    "5,638千円",
    "1,998千円",
    "173,909千円",
    "775,196千円",
  ],
  101: ["令和8年度", "30,049千円", "38,380,121千円"],
  102: ["令和8年度", "31,684千円", "29,005,144千円"],
  103: ["令和8年度", "1,945千円", "9,964,457千円"],
  104: [
    "1.775月",
    "1.725月",
    "令和8年12月1日",
    "令和9年1月1日",
    "令和9年4月1日",
    "公布の日",
  ],
  105: [
    "1.775月",
    "1.725月",
    "令和8年12月1日",
    "令和9年1月1日",
    "令和9年4月1日",
    "公布の日",
  ],
  106: [
    "799,000円",
    "776,000円",
    "365,000円",
    "342,000円",
    "210,000円",
    "令和9年1月1日",
  ],
  107: ["38,000円", "33,000円", "令和9年1月1日"],
  108: [
    "955,000円",
    "1.775月",
    "1.725月",
    "令和8年12月1日",
    "令和9年1月1日",
    "令和9年4月1日",
    "公布の日",
  ],
  109: ["291,000円", "275,000円", "令和9年1月1日"],
  110: [
    "4.9月",
    "5.0月",
    "2.6月",
    "2.65月",
    "令和8年4月1日",
    "令和8年12月1日",
    "令和9年4月1日",
    "公布の日",
    "主務教諭",
  ],
  111: [
    "3.90月",
    "3.95月",
    "令和8年4月1日",
    "令和8年12月1日",
    "令和9年4月1日",
    "公布の日",
  ],
  112: ["4.9月", "5.0月", "令和8年12月1日", "令和9年4月1日", "公布の日"],
  113: ["主務教諭", "令和9年4月1日"],
  114: [
    "4.9月",
    "5.0月",
    "2.6月",
    "2.65月",
    "令和8年4月1日",
    "令和8年12月1日",
    "令和9年4月1日",
    "公布の日",
    "主務教諭",
  ],
  115: ["主務教諭", "令和9年4月1日"],
  116: ["主務教諭", "業務量管理・健康確保措置", "令和9年4月1日"],
};
const R8_4_DECISIONS_SHA256 =
  "b20a04d46e8a6e3d636bce60fae74183a84f04e23e13bc005223022daa499dc6";
const R8_4_COUNCIL_INDEX_URL =
  "https://www.city.shinjuku.lg.jp/kusei/file08_00015.html";
const R8_4_SOURCE_PINS: Record<string, string> = {
  "https://www.city.shinjuku.lg.jp/content/000473494.pdf": "b47a07034e2419c5c20bb1c1b86a3fc7e716564fec3c26d2fa6dac4e82a25a19",
  [R8_4_DECISIONS_URL]: R8_4_DECISIONS_SHA256,
  [R8_4_COUNCIL_INDEX_URL]:
    "ed474107c364be7378162a8dc640baa2b5e777a0ddcdcbc51473776eda24402a",
  "https://www.city.shinjuku.lg.jp/content/000471815.pdf":
    "b99a1356f844cc97af5ce7724d76fb7a77a407379cf9e1f95fd3b8f524406eb0",
  "https://www.city.shinjuku.lg.jp/content/000471816.pdf":
    "c2a78d3c177a725ae7c2e9dd84d565b931e69ba19aa3cbf47de4e936f02d0c90",
  "https://www.city.shinjuku.lg.jp/content/000471817.pdf":
    "822bd776f4f6948006e0811601e72a7c946c08c878c2b09812842a2952a99f74",
  "https://www.city.shinjuku.lg.jp/content/000471818.pdf":
    "7ec518e057d62a1cd2a4d7854902a128302f885ab7c564689f5caf2cf2794e40",
  "https://www.city.shinjuku.lg.jp/content/000471819.pdf":
    "e7003f8f846ed0cb314a4232b7118e5a79ae00ae8fe5dff89c114b482bab9e0a",
  "https://www.city.shinjuku.lg.jp/content/000471834.pdf":
    "58c4553a7005ad4521b1f500025bbe0467b2084a94f94a7e59413a3d92c1f204",
  "https://www.city.shinjuku.lg.jp/content/000471835.pdf":
    "0c9eefc2b68c5b39c78ea20faa91839c62865c370eb524b3553c8a165fb579db",
  "https://www.city.shinjuku.lg.jp/content/000471836.pdf":
    "4319d5166f913b34c312243b14904b8ca379c174199384d442702bead5d3bcbb",
  "https://www.city.shinjuku.lg.jp/content/000471843.pdf":
    "eae1371771b758a431eeb0a62501ced72f53089b1122e9932c06db7d6e1fe9e4",
  "https://www.city.shinjuku.lg.jp/content/000471844.pdf":
    "d3b0b2a9a95e776ef1e32410ca5e4cc5029a31c3717066efc5eed5592b8a326b",
  "https://www.city.shinjuku.lg.jp/content/000471845.pdf":
    "5b37cbfb7cf09de3c276a34e601dea979600ae41ab24b946ce03fb4088b68ae9",
  "https://www.city.shinjuku.lg.jp/content/000471846.pdf":
    "1eae5338642a79eae748c7a7b4e0da5eff42e52fa6b38329af13761a01171d20",
  "https://www.city.shinjuku.lg.jp/content/000471847.pdf":
    "fe808b7a97fe7bf2aa557e2944f354a4e25d76282fe8ad7ec6d170fb26559fba",
  "https://www.city.shinjuku.lg.jp/content/000471848.pdf":
    "37f88b15bb82b2ac9da915fcfb6666c6d582bc66b67c4c9222d688449811417e",
  "https://www.city.shinjuku.lg.jp/content/000471849.pdf":
    "21db5eaa8917c8b87f7bf5767bd706fea21d23e6fd849718c725ad662912ab5f",
  "https://www.city.shinjuku.lg.jp/content/000471850.pdf":
    "710b5acef57a5bb733a1ac216a7240cd79743ab5c2d33e1d709f9523e1e2fe32",
  "https://www.city.shinjuku.lg.jp/content/000471851.pdf":
    "70c3bc379a1fea73795fe3f25cbf10f6f8296dcaa35a74254af75ead259be66e",
  "https://www.city.shinjuku.lg.jp/content/000471852.pdf":
    "e1c6b96c1c6251a372bad24e07df800d7c9980dc542cc4902757315affc582d4",
  "https://www.city.shinjuku.lg.jp/content/000471853.pdf":
    "623ad6dfb313d36a365ad893384871edcbe7bb68b0d75ec1bc4a2d963fb6f620",
  "https://www.city.shinjuku.lg.jp/content/000471195.pdf":
    "16591dad5381e00a9180072068b34f72ba28c6d37ce48d9edfce5a88fe06a8df",
  "https://www.city.shinjuku.lg.jp/content/000471282.pdf":
    "8248bb8b80d9dbddd88d37fc200d40564c353a213d10ace55f1cb1ddc977129c",
  "https://www.city.shinjuku.lg.jp/kusei/kuseijoho01_001109.html":
    "357189c1d9cf21ae01ccf742626ecda1255bed33f63ed4616e059f123a69efac",
  [R8_4_COUNCIL_SESSION_URL]:
    "e78ee9f42c9efd76386c1ccd26e25b50a607f4a9874eaf074fcae80ec924928f",
  "https://www.city.shinjuku.lg.jp/content/000472821.pdf":
    "1b889de69e834062f3b9a45bad24dd84033f1479517f03c6c565c29f08d8d45d",
  "https://www.city.shinjuku.lg.jp/content/000472822.pdf":
    "65300ac8e74eb27fe83257fa7da078255edecd7376883bb7d515b7ed374d4717",
  "https://www.city.shinjuku.lg.jp/content/000472823.pdf":
    "76a705db6fef43a1b1531b39b1a94071daa5cc0001a9faf391506df71fdcc39c",
  "https://www.city.shinjuku.lg.jp/content/000472824.pdf":
    "32e51a55e2982ea907a87a1c45d3f54e4c786f73240de735533c45b50df77e68",
  "https://www.city.shinjuku.lg.jp/content/000472825.pdf":
    "9b9cea91b38da004c4736efd6b5bbf9c37f4e6a9ce271066e927580bf4734ca3",
  "https://www.city.shinjuku.lg.jp/content/000472828.pdf":
    "92eb370f4261fb601d59c2710d08c89bb098aaecaf31e87dd6be2a6e8f23e4b2",
  "https://www.city.shinjuku.lg.jp/content/000472829.pdf":
    "a499bc0e73bd0d66d371747bb35b2a2bf2377d8b064f1348181ee7c2f2b50e00",
  "https://www.city.shinjuku.lg.jp/content/000472830.pdf":
    "bc9c7b086a37d6d86eca05066ce524ddda4a89057db71c825568f46ca1fc314d",
  "https://www.city.shinjuku.lg.jp/content/000472831.pdf":
    "f58de095030a953b4578ebe4f5571e1ea017a1b544ef1f5db8ea02989fdc95e8",
  "https://www.city.shinjuku.lg.jp/content/000472832.pdf":
    "e2ac0eea3ce4c2a56c2992e9c3a315dc3287d9e7d3e2f03fbd19c595c0fbe252",
  "https://www.city.shinjuku.lg.jp/content/000472833.pdf":
    "41e4602de24b247baadd003986d796c1955e51c892c65eb240a465716a37bcfc",
  "https://www.city.shinjuku.lg.jp/content/000472834.pdf":
    "5132fca70b93b573bd7e941966e126bfd205d025fa204b4add2afdf50e22083f",
  "https://www.city.shinjuku.lg.jp/content/000472835.pdf":
    "460e268d5f0d1d41c52c3180345c7acdd3fadca29eaca67c1364008d614078c0",
  "https://www.city.shinjuku.lg.jp/content/000472836.pdf":
    "f22ba68cb64408eb5ace832a5d184037de0c67d8d774c45c8e48f8e23f415772",
  "https://www.city.shinjuku.lg.jp/content/000472837.pdf":
    "87f61768a938a4ac7d520bc8a24feff1db82a4b205d8907b38c2b23041534738",
  "https://www.city.shinjuku.lg.jp/content/000472838.pdf":
    "85f158cc4dcd6a245743926bcb790a379116729049d5c62d9ea1f0e074be9004",
  "https://www.city.shinjuku.lg.jp/content/000472839.pdf":
    "82d08651bb434361438437f2054a1ef4987eb9dec0a8541b4d29524e06571cf4",
  "https://www.city.shinjuku.lg.jp/content/000472591.pdf":
    "66de86e9f5a163aa8a0eae638f8f31743a681c2c7c32688645cf27241121a176",
  "https://www.city.shinjuku.lg.jp/content/000472592.pdf":
    "ac833da59b66c4bc3b6ff2a4e1f14efd152b3e08536b27bab45103f7cc3673bf",
};

const R8_4_NEW_PAGE_PINS: Record<string, string> = {
  [R8_4_SUBMISSIONS_URL]:
    "d88a4307b4451704c44e8d2a25142910d0a5c052d219cc737e43688c0b0dcc4e",
  [R8_4_COUNCIL_SESSION_URL]:
    "d9a1c2f4f8e65d8b10ba14f5df232fc0a7b24123cdf4da1a5c9c71582fe9ce0d",
};
function r8_4ExpectedSourcePin(itemKey: string, url: string): string {
  const number = Number(itemKey.split("-").at(-1));
  return number >= 100 && number <= 116 && url in R8_4_NEW_PAGE_PINS
    ? R8_4_NEW_PAGE_PINS[url]
    : R8_4_SOURCE_PINS[url];
}

const R8_4_BUDGET_NUMBERS = new Set([81, 82, 100, 101, 102, 103]);

const r8_4Published = r8FourthSessionItems.filter(
  (item) => item.hasPublishableContent && item.itemType === "gian"
);
const R8_4_BUDGET_HEADINGS = {
  easy: [
    "この議案は 何ですか",
    "何に お金を 使いますか",
    "お金は どこから きますか",
    "この議案は どうなりましたか",
    "わからない こと",
  ],
  normal: [
    "予算の総額・規模",
    "何にお金を使うのか",
    "どこからお金を出すのか",
    "この議案のゆくえ",
    "分からないこと",
  ],
  hard: [
    "1. 補正の構成",
    "2. 第1表 歳入歳出予算",
    "3. 財源構成と主要事業",
    "4. 審議結果と会派態度",
    "5. 資料から読み取れない事項",
    "6. 一次資料一覧",
  ],
};
function r8_4Section(text: string, heading: string): string {
  const after = text.split(`## ${heading}\n`)[1];
  expect(after, heading).toBeDefined();
  return after?.split(/\n## /)[0] ?? "";
}

function r8_4Status(c: (typeof billContentsR8_4)[number]): string {
  const level = c.difficulty_level;
  const number = Number(c.bill_slug.split("-").at(-1));
  const section = r8_4Section(
    c.content,
    level === "easy"
      ? "この議案は どうなりましたか"
      : level === "normal"
        ? "この議案のゆくえ"
        : R8_4_BUDGET_NUMBERS.has(number)
          ? "4. 審議結果と会派態度"
          : "1. 議案の基本情報"
  );
  if (level !== "hard" || R8_4_BUDGET_NUMBERS.has(number)) return section;
  const blocks = section.split("\n- 審議状況:\n");
  expect(blocks).toHaveLength(2);
  return blocks[1];
}

const R8_4_DECISIONS_REFERENCE =
  `- ${R8_4_DECISIONS_URL}\n  SHA-256: \`${R8_4_DECISIONS_SHA256}\``;
const R8_4_STATUS_LINES = {
  easy: [
    "【原案可決】［げんあんかけつ］（＝出した 通りの 内容で 決まること）でした。",
    "2026年（令和8年）第4回定例会に 出した 案です。",
    "2026年（令和8年）の 第4回定例会で 決まりました。",
    "会期は 2026年（令和8年）11月27日（金）に 始まりました。",
    "12月11日（金）に 終わりました。",
    "区の 議決結果の ページで 確かめました。",
    "その ページは 2026年（令和8年）12月11日（金）に 更新されました。",
    VOTE_ABSENCE.easy,
  ],
  normal: [
    "令和8年第4回定例会に提出された議案です。",
    "会期は令和8年11月27日から令和8年12月11日まででした。",
    "区の議決結果ページ（令和8年12月11日更新）によると、原案可決されました。",
    VOTE_ABSENCE.normal,
  ],
  hard: [
    "令和8年第4回定例会に提出された議案である。",
    "会期は令和8年11月27日から令和8年12月11日までであった。",
    "議決結果ページ（最終更新日 令和8年12月11日）によると、「原案可決」と議決された。",
    VOTE_ABSENCE.hard,
  ],
};

describe("令和8年第4回定例会の公開対象の解説", () => {
  it("公開インベントリと3難易度の組が完全一致する", () => {
    expect(r8_4Published).toHaveLength(36);
    expect(billContentsR8_4).toHaveLength(108);
    expect(
      billContentsR8_4.map((c) => `${c.bill_slug}:${c.difficulty_level}`).sort()
    ).toEqual(
      r8_4Published
        .flatMap((item) =>
          ["easy", "normal", "hard"].map(
            (level) => `${buildR8_4ItemKey(item)}:${level}`
          )
        )
        .sort()
    );
  });
  it("全108変種のtitle・summary・保護本文は開始コミットと一致する", () => {
    const protectedFields = billContentsR8_4.map((c) => [c.bill_slug, c.difficulty_level, c.title, c.summary,
      c.content.replace(statusSection(c.content, c.difficulty_level), "")
        .replace(unknownSection(c.content), "")
        .replace(/^## (?:6\. 一次資料一覧|出典)[\s\S]*$/m, "").trimEnd()]);
    expect(createHash("sha256").update(JSON.stringify(protectedFields)).digest("hex"))
      .toBe("c9133070f3fa3699b9b2134cde9e8b50fd2490175f45cee53e9c2db2123960e5");
  });
  it.each(
    billContentsR8_4
  )("$bill_slug:$difficulty_level の固定見出しと閉会後の議決結果", (c) => {
    const level = c.difficulty_level;
    const n = Number(c.bill_slug.split("-").at(-1));
    expect(h2Headings(c.content)).toEqual(
      R8_4_BUDGET_NUMBERS.has(n)
        ? R8_4_BUDGET_HEADINGS[level]
        : STANDARD_ORDINANCE_HEADINGS[level]
    );
    const unknown = r8_4Section(
      c.content,
      level === "easy"
        ? "わからない こと"
        : level === "normal"
          ? "分からないこと"
          : "5. 資料から読み取れない事項"
    );
    expect(
      unknown.split("\n").filter((line) => line.startsWith("- ")).length
    ).toBeGreaterThanOrEqual(2);
    expect(validateVoteText([c])).toEqual([]);
    const status = r8_4Status(c).replace(voteText(c.bill_slug, level) + "\n\n", "").trim();
    const expected = R8_4_STATUS_LINES[level];
    if (level === "easy") {
      expect(status).toBe(expected.join("\n"));
    } else {
      expect(status.replace(/\n+/g, "")).toBe(expected.join(""));
    }
    if (level === "hard") {
      const sources = r8_4Section(c.content, "6. 一次資料一覧");
      expect(sources.trim().split("\n\n")).toContain(
        R8_4_DECISIONS_REFERENCE
      );
    }
    expect(`${c.title}\n${c.summary}\n${c.content}`).not.toMatch(
      /12月2日|公表されて|採決等が予定|採決等の 予定|^会期は.*まで(?:です|である)。$/m
    );
    if (n === 81) {
      for (const name of [
        "仮称早稲田南町地域ささえあい館建設設計等委託",
        "私立保育所整備設計等委託",
        "早稲田南町保育園分園解体設計委託",
        "早稲田南町児童館建設設計等委託",
      ])
        expect(c.content).toContain(`### ${name}`);
    }
  });
  it.each(
    billContentsR8_4.filter((c) => c.difficulty_level !== "easy")
  )("$bill_slug:$difficulty_level の最低限の事実が残る", (c) => {
    const facts = R8_4_REQUIRED_FACTS[Number(c.bill_slug.split("-").at(-1))];
    expect(facts).toBeDefined();
    for (const fact of facts)
      expect(r8_4FactText(c.content), fact).toContain(r8_4FactText(fact));
  });
  it.each(
    billContentsR8_4.filter(
      (c) =>
        c.difficulty_level === "hard" &&
        Number(c.bill_slug.split("-").at(-1)) >= 100
    )
  )("$bill_slug の一次資料一覧は自分の全文・概要と12月12日保存の3ページ", (c) => {
    const item = r8_4Published.find(
      (entry) => buildR8_4ItemKey(entry) === c.bill_slug
    );
    expect(item).toBeDefined();
    if (!item) throw new Error(c.bill_slug);
    const sources = r8_4Section(c.content, "6. 一次資料一覧");
    const urls = [
      "https://www.city.shinjuku.lg.jp/content/000473494.pdf",
      item.fullTextPdfUrl,
      item.overviewPdfUrl,
      R8_4_SUBMISSIONS_URL,
      R8_4_COUNCIL_SESSION_URL,
      R8_4_DECISIONS_URL,
    ];
    expect(sources.match(/https?:\/\/[^\s|)]+/g)?.sort()).toEqual(
      [...urls].sort()
    );
    for (const url of urls) {
      if (!url) throw new Error("一次資料URLがない");
      expect(sources).toContain(r8_4ExpectedSourcePin(c.bill_slug, url));
    }
  });
  it("第113号は添付された公布文を根拠にしない", () => {
    const variants = billContentsR8_4.filter(
      (c) => c.bill_slug === "shinjuku-2026-r4-gian-113"
    );
    expect(variants).toHaveLength(3);
    for (const c of variants) expect(c.content).not.toContain("公布");
  });
  it("第81号の4件の期間と限度額が対応する", () => {
    const expected = [
      [
        "仮称早稲田南町地域ささえあい館建設設計等委託",
        "16,584",
        "1,658万4千円",
        false,
      ],
      ["私立保育所整備設計等委託", "65,191", "6,519万1千円", false],
      ["早稲田南町保育園分園解体設計委託", "3,401", "340万1千円", true],
      ["早稲田南町児童館建設設計等委託", "55,962", "5,596万2千円", false],
    ] as const;
    for (const c of billContentsR8_4.filter((c) =>
      c.bill_slug.endsWith("-81")
    )) {
      for (const [name, amount, easyAmount, single] of expected) {
        const part =
          c.content.split(`### ${name}\n`)[1]?.split(/\n#{2,3} /)[0] ?? "";
        expect(part).toContain(
          c.difficulty_level === "easy" ? easyAmount : `${amount}千円`
        );
        expect(part.normalize("NFKC")).toContain("令和9年度");
        if (single) expect(part).not.toContain("令和10年度");
        else expect(part).toContain("令和10年度");
      }
    }
  });
});

describe("令和8年第4回定例会36件の主張台帳の構造", () => {
  const rows = readLedger(R8_4_CLAIM_LEDGER_PATH);
  const noSource =
    "（本件は解説本文が「一次資料に記載がない」と明示している箇所であり、事実主張ではない）";
  it.each([
    R8_4_SUBMISSIONS_URL,
    R8_4_COUNCIL_SESSION_URL,
  ])("%s の保存版は議案番号の範囲が違えば受け付けない", (url) => {
    const oldPin = r8_4ExpectedSourcePin("shinjuku-2026-r4-gian-99", url);
    const newPin = r8_4ExpectedSourcePin("shinjuku-2026-r4-gian-100", url);
    expect(oldPin).toBe(R8_4_SOURCE_PINS[url]);
    expect(newPin).toBe(R8_4_NEW_PAGE_PINS[url]);
    expect(newPin).not.toBe(oldPin);
  });
  it("全36件をBOM・CRLFの11列で記録する", () => {
    const bytes = readFileSync(R8_4_CLAIM_LEDGER_PATH);
    expect([...bytes.subarray(0, 3)]).toEqual([239, 187, 191]);
    expect(bytes.subarray(-2).toString("utf8")).toBe("\r\n");
    expect(bytes.toString("utf8").replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    expect(Object.keys(rows[0])).toEqual([
      "item_key",
      "difficulty",
      "content_field",
      "claim_id",
      "final_claim",
      "source_url",
      "source_sha256",
      "page_or_section",
      "evidence_excerpt",
      "verdict",
      "reviewed_content_sha256",
    ]);
    expect([...new Set(rows.map((r) => r.item_key))].sort()).toEqual(
      r8_4Published.map(buildR8_4ItemKey).sort()
    );
    expect(new Set(rows.map((r) => r.claim_id)).size).toBe(rows.length);
    expect([...new Set(rows.map((r) => r.verdict))].sort()).toEqual([
      "needs_source",
      "supported",
    ]);
    for (const r of rows) {
      for (const field of [
        "final_claim",
        "source_url",
        "page_or_section",
        "evidence_excerpt",
      ])
        expect(r[field]).toBeTruthy();
      expect(r.source_sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(r.reviewed_content_sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(r.source_sha256).toBe(
        r8_4ExpectedSourcePin(r.item_key, r.source_url)
      );
      if (r.verdict === "needs_source") {
        expect(r.page_or_section).toBe("出典に記載がない事項");
        expect(r.evidence_excerpt).toBe(noSource);
      } else expect(r.evidence_excerpt).not.toBe(noSource);
    }
  });
  it.each(
    billContentsR8_4
  )("$bill_slug:$difficulty_level の全フィールド・出典URL・開示を記録する", (c) => {
    const matched = rows.filter(
      (r) => r.item_key === c.bill_slug && r.difficulty === c.difficulty_level
    );
    expect([...new Set(matched.map((r) => r.content_field))].sort()).toEqual([
      "content",
      "summary",
      "title",
    ]);
    for (const r of matched)
      expect(r.reviewed_content_sha256).toBe(contentSha256(c));
    for (const url of c.content.match(/https?:\/\/[^\s|)]+/g) ?? [])
      expect(matched.some((r) => r.source_url === url)).toBe(true);
    const status = r8_4Status(c).replace(/\s/g, "");
    const isStatusClaim = (claim: string) =>
      status.includes(claim.replace(/\s/g, ""));
    if (c.difficulty_level === "easy") {
      expect(
        matched.filter(
          (r) =>
            r.content_field === "content" &&
            r.final_claim.includes("12月11日（金）に 終わりました。")
        )
      ).toEqual([
        expect.objectContaining({
          final_claim: "12月11日（金）に 終わりました。",
          source_url: R8_4_COUNCIL_INDEX_URL,
          evidence_excerpt: expect.stringContaining(
            "令和8年第4回定例会は12月11日に閉会しました"
          ),
          verdict: "supported",
        }),
      ]);
    }
    const decisionRows = matched.filter(
      (r) => r.source_url === R8_4_DECISIONS_URL
    );
    expect(
      decisionRows.some(
        (r) =>
          r.content_field === "content" &&
          r.verdict === "supported" &&
          r.final_claim.includes("原案可決") &&
          isStatusClaim(r.final_claim)
      )
    ).toBe(true);
    expect(
      matched.some(
        (r) =>
          r.content_field === "content" &&
          r.verdict === "needs_source" &&
          /議決日|決まった日/.test(r8_4FactText(r.final_claim)) &&
          /議員|投票/.test(r8_4FactText(r.final_claim)) &&
          isStatusClaim(r.final_claim)
      )
    ).toBe(true);
    expect(
      matched.some(
        (r) =>
          r.source_url === R8_4_SUBMISSIONS_URL &&
          r.verdict === "supported" &&
          /第4回定例会に(?:提出|出した)/.test(r8_4FactText(r.final_claim)) &&
          isStatusClaim(r.final_claim)
      )
    ).toBe(true);
  });
});

describe("R8-4の閉会後の議決状態（AC6）", () => {
  it.each(r8_4Published)(
    "第$itemNumber号議案の公式結果は原案可決",
    (item) => {
      expect(item.decision).toBe("原案可決");
    }
  );
});

describe("第86〜99号の独立した施設・団体・期間ピン（AC7）", () => {
  it.each(
    R8_4_MANAGER_PINS
  )("第$number 号の3難易度は自分の施設・団体・期間だけを示す", (pin) => {
    const variants = billContentsR8_4.filter(
      (c) => c.bill_slug === `shinjuku-2026-r4-gian-${pin.number}`
    );
    expect(variants).toHaveLength(3);
    for (const c of variants) {
      const text = r8_4FactText(`${c.title}\n${c.summary}\n${c.content}`);
      const body = r8_4FactText(c.content);
      const officeFacts =
        c.difficulty_level === "easy" && pin.number >= 87 && pin.number <= 96
          ? [pin.location, `${pin.facilities[0]}の中`]
          : [pin.office];
      for (const fact of [
        ...pin.facilities,
        pin.operator,
        pin.location,
        ...officeFacts,
      ]) {
        expect(body, `${c.bill_slug}:${c.difficulty_level} ${fact}`).toContain(
          r8_4FactText(fact)
        );
      }
      for (const facility of pin.facilities)
        expect(r8_4FactText(c.title)).toContain(
          r8_4FactText(facility.replace(/^新宿区立/, ""))
        );
      const start =
        c.difficulty_level === "easy"
          ? "2027年（令和9年）4月1日"
          : "令和9年4月1日";
      const end =
        c.difficulty_level === "easy"
          ? `${pin.endYear === 12 ? 2030 : 2032}年（令和${pin.endYear}年）3月31日`
          : `令和${pin.endYear}年3月31日`;
      for (const date of [start, end])
        expect(body).toContain(r8_4FactText(date));
      // A wrong term must fail even if the correct term remains elsewhere.
      const wrongEndYear = pin.endYear === 12 ? 14 : 12;
      const wrongGregorian = pin.endYear === 12 ? 2032 : 2030;
      for (const field of [c.title, c.summary, c.content]) {
        const fieldText = r8_4FactText(field);
        expect(fieldText).not.toContain(`令和${wrongEndYear}年3月31日`);
        expect(fieldText).not.toContain(`${wrongGregorian}年`);
      }
      expect(body).toContain("地方自治法");
      expect(body).toContain("第244条の2第3項");
      if (c.difficulty_level === "hard")
        expect(body).toContain("令和8年11月27日");
      for (const other of R8_4_MANAGER_PINS) {
        if (other.number === pin.number) continue;
        for (const address of [other.location, other.office]) {
          // Several community-centre offices repeat their own facility address.
          if ([pin.location, pin.office].includes(address)) continue;
          expect(text, `第${pin.number}号に第${other.number}号の住所が混入`)
            .not.toContain(r8_4FactText(address));
        }
        for (const facility of other.facilities) {
          // Compare entire facility names after prefix stripping, not locality substrings.
          expect(
            text,
            `第${pin.number}号に第${other.number}号の施設が混入`
          ).not.toContain(r8_4FactText(facility.replace(/^新宿区立/, "")));
        }
      }
    }
  });
});

describe("第86〜99号の固有事実は各議案の全文PDFに紐づく（AC9）", () => {
  const rows = readLedger(R8_4_CLAIM_LEDGER_PATH);
  it.each(
    R8_4_MANAGER_PINS
  )("第$number 号の施設・団体・期間の根拠は自分のPDF", (pin) => {
    for (const difficulty of ["easy", "normal", "hard"]) {
      const own = rows.filter(
        (r) =>
          r.item_key === `shinjuku-2026-r4-gian-${pin.number}` &&
          r.difficulty === difficulty &&
          r.source_url ===
            `https://www.city.shinjuku.lg.jp/content/${pin.pdf}.pdf` &&
          r.verdict === "supported"
      );
      for (const fact of [
        ...pin.facilities,
        pin.operator,
        "令和9年4月1日",
        `令和${pin.endYear}年3月31日`,
      ]) {
        expect(
          own.some((r) =>
            r8_4FactText(r.evidence_excerpt).includes(r8_4FactText(fact))
          ),
          `${pin.number}:${difficulty} ${fact}`
        ).toBe(true);
      }
    }
  });
});

describe("R8-4 Wave 2 修正の出典と対象範囲", () => {
  const reasons: Record<number, string> = {
    "104":
      "新宿区議会議員の議員報酬の額及び期末手当の支給割合を改定する必要があるため",
    "105":
      "区長及び副区長の給料の額及び期末手当の支給割合を改定する必要があるため",
    "106": "新宿区監査委員の給料及び報酬の額を改定する必要があるため",
    "107": "新宿区選挙管理委員会の委員等の報酬の額を改定する必要があるため",
    "108":
      "新宿区教育委員会教育長の給料の額及び期末手当の支給割合を改定する必要があるため",
    "109": "新宿区教育委員会の委員の報酬の額を改定する必要があるため",
    "110":
      "特別区人事委員会の勧告を受け職員の給与を改定するとともに、区立幼稚園等に新たに導入される主務教諭をこの条例の対象から除く必要があるため",
    "111":
      "特別区人事委員会の勧告を受け、特定任期付職員の給与を改定する必要があるため",
    "112":
      "職員等の給与改定に伴い、会計年度任用職員の期末手当及び勤勉手当の支給割合を改定する必要があるため",
    "113":
      "区立幼稚園等に新たに導入される主務教諭をこの条例の対象から除く必要があるため",
    "114":
      "特別区人事委員会の勧告を受け幼稚園教育職員の給与を改定するとともに、区立幼稚園等に新たに導入される主務教諭をこの条例の対象に加える必要があるため",
    "115":
      "区立幼稚園等に新たに導入される主務教諭をこの条例の対象に加える必要があるため",
    "116":
      "区立幼稚園等に新たに導入される主務教諭をこの条例の対象に加えるほか、公立の義務教育諸学校等の教育職員の給与等に関する特別措置法等の一部を改正する法律（令和7年法律第68号）の施行による公立の義務教育諸学校等の教育職員の給与等に関する特別措置法（昭和46年法律第77号）の改正に合わせ規定を整備する必要があるため",
  };
  it.each(
    Object.entries(reasons)
  )("第%s号の提案理由を公式文のまま引用する", (number, reason) => {
    for (const level of ["normal", "hard"]) {
      const variant = billContentsR8_4.find(
        (c) =>
          c.bill_slug === `shinjuku-2026-r4-gian-${number}` &&
          c.difficulty_level === level
      )!;
      const opening = variant.content.split(/^## /m)[1];
      const quote = opening
        .split("\n")
        .filter((line) => line.startsWith("> "))
        .map((line) => line.slice(2))
        .join("")
        .replace(/\s/g, "");
      expect(quote).toBe(reason);
    }
  });
  it("第106号の期末手当は概要の常勤欄の注記に限定し、不明な対象と時期を開示する", () => {
    for (const level of ["normal", "hard"]) {
      const variant = billContentsR8_4.find(
        (c) =>
          c.bill_slug === "shinjuku-2026-r4-gian-106" &&
          c.difficulty_level === level
      )!;
      const text = variant.content;
      expect(text).toMatch(/概要[^。]*常勤[^。]*0\.1月/);
      const unknowns = text.split(
        level === "normal"
          ? "## 分からないこと"
          : "## 5. 資料から読み取れない事項"
      )[1];
      expect(unknowns).toContain("非常勤");
      expect(unknowns).toContain("議員選出");
      expect(unknowns).toMatch(/時期|適用/);
    }
  });
  it("第104〜116号のnormal見出しはWave 1と同じ言い切りの形にする", () => {
    const variants = billContentsR8_4.filter(
      (c) =>
        c.difficulty_level === "normal" &&
        Number(c.bill_slug.split("-").at(-1)) >= 104
    );
    expect(variants).toHaveLength(13);
    for (const variant of variants) expect(variant.title).not.toMatch(/案$/);
  });
  it("第106号はeasyの手当の文自体を常勤に限定し、hardの注記は概要節に置く", () => {
    const variants = billContentsR8_4.filter(
      (c) => c.bill_slug === "shinjuku-2026-r4-gian-106"
    );
    const easy = variants.find((c) => c.difficulty_level === "easy")!.content;
    expect(easy).toContain("常勤の 委員の 【期末手当】");
    const unknowns = easy.split("## わからない こと")[1];
    expect(unknowns).toContain("非常勤や 議員から 選ぶ 委員");
    expect(unknowns).toContain("手当が 増える 時期");
    const hard = variants.find((c) => c.difficulty_level === "hard")!.content;
    const articles = hard
      .split("## 2. 改め文・条文の内容")[1]
      .split("## 3.")[0];
    const overview = hard
      .split("## 3. 概要資料が示す改正の位置づけ")[1]
      .split("## 4.")[0];
    expect(articles).not.toContain("期末手当");
    expect(overview).toMatch(/概要[^。]*常勤[^。]*0\.1月/);
  });
  it("第113号hardは改め文と概要の説明をそれぞれの節に置く", () => {
    const hard = billContentsR8_4.find(
      (c) =>
        c.bill_slug === "shinjuku-2026-r4-gian-113" &&
        c.difficulty_level === "hard"
    )!.content;
    const articles = hard
      .split("## 2. 改め文・条文の内容")[1]
      .split("## 3.")[0];
    const overview = hard
      .split("## 3. 概要資料が示す改正の位置づけ")[1]
      .split("## 4.")[0];
    expect(articles.trim()).toBe(
      "第1条第2項の「副園長」の次に「、主務教諭」を加える。"
    );
    expect(overview).toContain(
      "概要は、主務教諭の導入に伴い、この条例の除外対象に主務教諭を加えるとしている。"
    );
  });
  it.each([110, 114])("第%s号は計算による年度別総額を記さない", (number) => {
    const variants = billContentsR8_4.filter(
      (c) => c.bill_slug === `shinjuku-2026-r4-gian-${number}`
    );
    for (const variant of variants) {
      expect(variant.content).not.toMatch(
        /(?:令和8年度|2026年度)[^。]*(?:合計|年間支給月数)[^。]*5\.0月/
      );
      expect(variant.content).toContain("4.9月");
      expect(variant.content).toContain("5.0月");
    }
  });
});
