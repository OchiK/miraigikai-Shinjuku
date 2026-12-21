import type {
  BillContentWithBillSlug,
  DifficultyLevel,
} from "./bill-contents-data";
import {
  parseVoteMarks,
  R8_4_VOTE_COLUMNS,
  r8_4BillVotes,
} from "./shinjuku-faction-stances";

/** Explicit PDF outcomes, independent of slug parsing and inventory defaults. */
export const R8_4_RESULTS: Readonly<Record<string, "可決" | "否決">> = {
  ...Object.fromEntries(
    [
      81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98,
      99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113,
      114, 115, 116,
    ].map((n) => [`shinjuku-2026-r4-gian-${n}`, "可決" as const])
  ),
  "shinjuku-2026-r4-giin-15": "否決",
  "shinjuku-2026-r4-giin-16": "否決",
  "shinjuku-2026-r4-giin-17": "可決",
  "shinjuku-2026-r4-giin-18": "可決",
  "shinjuku-2026-r4-giin-19": "可決",
  "shinjuku-2026-r4-giin-20": "可決",
};

export const VOTE_ABSENCE = {
  easy: "決まった 日と 議員 一人ひとりの 投票は、資料に ありません。",
  normal: "議決日と所属議員ごとの投票は、確認した一次資料に載っていません。",
  hard: "議決日と所属議員ごとの投票は、確認した一次資料に記載がない。",
} as const;
export const VOTE_REASONS_ABSENCE = {
  easy: "会派の 賛否の 理由は わかりません。\n討論と 委員会で 話し合った 内容も わかりません。",
  normal: "各会派の賛否の理由・討論と、委員会での審査の内容は確認できません。",
  hard: "各会派の賛否の理由・討論と、委員会での審査の内容は確認できない。",
} as const;
export const ABSTENTION_UNKNOWN = {
  easy: "だれが 棄権したかは、資料に ありません。",
  normal: "誰が棄権したかは、このPDFに載っていません。",
  hard: "棄権した議員名は、このPDFに記載がない。",
} as const;

export function hasAbstention(billKey: string): boolean {
  return (
    r8_4BillVotes.find((v) => v.billKey === billKey)?.notes?.["新宿会"] ===
    "1人棄権"
  );
}

export function abstentionText(
  billKey: string,
  level: DifficultyLevel
): string {
  if (!hasAbstention(billKey)) return "";
  return {
    easy: "【棄権】［きけん］（＝賛成も 反対も 示さないこと）の 注記です。\n新宿未来の会の 欄は 賛成（○）です。\n「1人棄権」と 書いて あります。",
    normal: "新宿未来の会の欄は賛成（○）で、「1人棄権」と注記されています。",
    hard: "新宿未来の会の欄は賛成（○）で、「1人棄権」の注記がある。",
  }[level];
}

function columns(billKey: string) {
  const bill = r8_4BillVotes.find((v) => v.billKey === billKey);
  if (!bill) throw new Error(`会派賛否が見つかりません: ${billKey}`);
  const stances = parseVoteMarks(bill.marks, 9);
  return R8_4_VOTE_COLUMNS.map((column, i) => ({
    ...column,
    stance: stances[i],
    note: bill.notes?.[column.heading],
  }));
}

export function voteText(billKey: string, level: DifficultyLevel): string {
  const cs = columns(billKey);
  const result = R8_4_RESULTS[billKey];
  if (!result) throw new Error(`議決結果が見つかりません: ${billKey}`);
  const no = cs.filter((c) => c.stance === "against");
  let text: string;
  if (level === "hard") {
    text = [
      "「議案の概要と審議結果」の会派態度は次のとおりである。",
      "",
      "| 会派（表の略称） | 態度 |",
      "|------|------|",
      ...cs.map(
        (c) =>
          `| ${c.heading}（${c.nameAtVote}） | ${c.stance === "for" ? "賛成（○）" : "反対（×）"}${c.note ? `／${c.note}` : ""} |`
      ),
      ...(billKey.includes("-giin-")
        ? []
        : ["", `議決結果の欄は「${result}」である。`]),
    ].join("\n");
  } else if (level === "easy") {
    text = [
      "「議案の 概要と 審議結果」で 確かめました。",
      "会派は 9つです。",
      no.length
        ? `賛成は ${9 - no.length}つ、反対は ${no.length}つでした。`
        : "9つの 会派 すべてが 賛成しました。",
      "",
      ...cs.map(
        (c) =>
          `- ${c.nameAtVote}は ${c.stance === "for" ? "賛成" : "反対"}でした。`
      ),
    ].join("\n");
  } else {
    text = [
      "「議案の概要と審議結果」による会派ごとの態度は次のとおりです。",
      "",
      ...cs.map(
        (c) =>
          `- ${c.nameAtVote}: ${c.stance === "for" ? "賛成（○）" : "反対（×）"}`
      ),
    ].join("\n");
  }
  return [
    text,
    abstentionText(billKey, level),
    level === "easy"
      ? "これは 会派ごとの 態度です。"
      : level === "normal"
        ? "これは会派ごとの態度です。"
        : "これは会派ごとの態度である。",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function statusSection(content: string, level: DifficultyLevel): string {
  if (level !== "hard")
    return (
      content
        .split(/(?=^## )/m)
        .find((s) => /^## この議案(?:は どうなりましたか|のゆくえ)/.test(s)) ??
      ""
    );
  const dedicated = content
    .split(/(?=^## )/m)
    .find((s) => /^## 4\. 審議結果と会派態度/.test(s));
  if (dedicated) return dedicated;
  return (
    content.match(/(?:^|\n)- 審議状況:[\s\S]*?(?=\n## |$)/)?.[0].trimStart() ??
    ""
  );
}

export function unknownSection(content: string): string {
  return (
    content
      .split(/(?=^## )/m)
      .find((s) =>
        /^## (?:わからない こと|分からないこと|5\. 資料から読み取れない事項)/.test(
          s
        )
      ) ?? ""
  );
}

export function validateVoteText(
  contents: readonly BillContentWithBillSlug[]
): string[] {
  const errors: string[] = [];
  const once = (text: string, part: string) => text.split(part).length === 2;
  for (const c of contents) {
    const id = `${c.bill_slug}:${c.difficulty_level}`;
    const result = R8_4_RESULTS[c.bill_slug];
    if (!result) {
      errors.push(`${id}: 結果未定義`);
      continue;
    }
    const status = statusSection(c.content, c.difficulty_level);
    const unknown = unknownSection(c.content);
    if (c.bill_slug.includes("-giin-")) {
      for (const field of ["title", "summary", "content"] as const) {
        if (c[field].includes("原案可決"))
          errors.push(`${id}: 議員提出議案の${field}に原案可決`);
      }
      if (!once(unknown, VOTE_ABSENCE[c.difficulty_level]))
        errors.push(`${id}: 不明事項の議決日・個人投票の不記載欠落`);
    }
    if (!once(status, voteText(c.bill_slug, c.difficulty_level)))
      errors.push(`${id}: 会派本文の不一致・重複`);
    if (!once(status, VOTE_ABSENCE[c.difficulty_level]))
      errors.push(`${id}: 議決日・個人投票の不記載欠落`);
    if (!once(unknown, VOTE_REASONS_ABSENCE[c.difficulty_level]))
      errors.push(`${id}: 理由・討論・委員会の不記載欠落`);
    if (hasAbstention(c.bill_slug) !== status.includes("1人棄権"))
      errors.push(`${id}: 棄権注記不一致`);
    if (
      hasAbstention(c.bill_slug) &&
      !unknown.includes(ABSTENTION_UNKNOWN[c.difficulty_level])
    )
      errors.push(`${id}: 棄権者不明の不記載欠落`);
    if (
      !r8_4BillVotes
        .find((v) => v.billKey === c.bill_slug)!
        .marks.includes("×") &&
      /反対[:（]|反対でした/.test(status)
    )
      errors.push(`${id}: 全会一致に反対会派`);
    const stated =
      status.replace(/【|】/g, "").match(/原案可決|可決|否決/g) ?? [];
    if (
      !stated.length ||
      stated.some((s) => (s === "原案可決" ? "可決" : s) !== result)
    )
      errors.push(`${id}: 議決結果不一致`);
  }
  return errors;
}
