import { describe, expect, it } from "vitest";
import {
  checkTranslation,
  checkTranslationAmounts,
  checkTranslationGeneralNumbers,
  checkTranslationDates,
  checkTranslationTimes,
  checkTranslationTableOrder,
  checkTranslationResults,
  checkTranslationGroups,
  checkTranslationNumbers,
  checkTranslationQuotations,
  checkTranslationStructure,
  checkTranslationTerminology,
} from "./translation-checks";
import { billContentsWithBillSlug } from "./bill-contents-data";
import { r8_3BillTranslationsWithBillSlug } from "./bill-translations-r8-3-data";
import { r8_3GianKey, r8_3NinteiKey } from "./shinjuku-r8-3-inventory";
import { TRANSLATION_PARLIAMENTARY_GROUPS } from "./translation-terms";

function realPair(slug: string) {
  const source = billContentsWithBillSlug.find(
    (row) => row.bill_slug === slug && row.difficulty_level === "normal"
  );
  const translated = r8_3BillTranslationsWithBillSlug.find(
    (row) => row.bill_slug === slug
  );
  if (!source || !translated)
    throw new Error(`Missing real translation: ${slug}`);
  return { source, translated };
}

describe("分割した検査の単独実行", () => {
  it.each([
    ["金額", checkTranslationAmounts, "33万円", "¥330,000", "¥33,000"],
    ["一般数値", checkTranslationGeneralNumbers, "△17", "-17", "17"],
    [
      "日付", checkTranslationDates, "令和8年10月15日",
      "October 15, 2026", "October 15, 2025",
    ],
    ["時刻", checkTranslationTimes, "18時", "6 p.m.", "8 p.m."],
    [
      "表内順序", checkTranslationTableOrder, "| 100円→200円 |",
      "| ¥100→¥200 |", "| ¥200→¥100 |",
    ],
    [
      "議決結果", checkTranslationResults, "原案可決",
      "passed as originally proposed (原案可決)", "passed (可決)",
    ],
    [
      "会派", checkTranslationGroups, "新宿未来の会",
      "Shinjuku Mirai no Kai (新宿未来の会)", "a group",
    ],
  ] as const)(
    "%s の正訳を通し誤訳を検出する",
    (_name, check, source, correct, wrong) => {
      expect(check(source, correct)).toEqual([]);
      expect(check(source, wrong)).not.toEqual([]);
    }
  );
});

describe("元号期間と期間ではない年数", () => {
  it.each(["〜", "～"])("%s 形式の第2年の数字を引き続き要求する", (separator) => {
    expect(
      checkTranslationNumbers(`令和9${separator}14年度`, "fiscal 2027–2032")
    ).toEqual(["Missing source number: 14"]);
  });
  it.each([73, 74, 75])("第%i号の元号注記の第2年の変異を検出する", (number) => {
    const { source, translated } = realPair(r8_3GianKey(number));
    const summary = translated.summary.replace("(Reiwa 9–14)", "(Reiwa 9–15)");
    expect(summary).not.toBe(translated.summary);
    expect(checkTranslationNumbers(source.summary, summary)).toEqual([
      "Missing source number: 14",
    ]);
    expect(checkTranslation(source, { ...translated, summary })).toEqual([
      "summary: Missing source number: 14",
    ]);
  });
  it.each([
    ["令和9年度から令和14年度", "from fiscal 2027 to fiscal 2032"],
    ["令和9〜14年度", "fiscal 2027–2032 (Reiwa 9–14)"],
    ["平成30年度から令和2年度", "2018 (Heisei 30) through 2020 (Reiwa 2)"],
    ["平成30年度から令和元年度", "2018 (Heisei 30) through 2019 (Reiwa 1)"],
    ["令和元〜3年度", "fiscal 2019–2021"],
    ["昭和63年から平成2年", "1988 (Showa 63) through 1990 (Heisei 2)"],
    ["令和8年度から3年間", "for 3 years from fiscal 2026"],
    ["令和8年度から10年度", "fiscal 2026–2028"],
    ["令和8年から10年", "2026–2028"],
    ["大正元年から明治45年", "1912 (Taisho 1) to 1912 (Meiji 45)"],
  ])("%s の正しい期間を通す", (source, target) => {
    expect(checkTranslationNumbers(source, target)).toEqual([]);
  });
  it.each([
    ["平成30年度から令和2年度", "2020 (Reiwa 2) through 2018 (Heisei 30)", "2018–2020"],
    ["平成30年度から令和2年度", "2018 (Heisei 30) through 2021 (Reiwa 2)", "2018–2020"],
    ["令和9年度から令和14年度", "from fiscal 2032 to fiscal 2027", "2027–2032"],
    ["令和8年度から10年度", "fiscal 2026–2027", "2026–2028"],
    ["令和8年から10年", "2026–2027", "2026–2028"],
  ])("%s の誤った期間を検出する", (source, target, range) => {
    expect(checkTranslationNumbers(source, target)).toContain(
      `Missing ordered era range: ${range}`
    );
  });
  it.each([
    ["平成30年", "2018 (Reiwa 30)", "2018 (Reiwa 30)"],
    ["平成30年度から令和2年度", "2018 (Heisei 30) through 2021 (Reiwa 2)", "2021 (Reiwa 2)"],
  ])("%s と西暦の不一致を検出する", (source, target, annotation) => {
    expect(checkTranslationNumbers(source, target)).toContain(
      `Mismatched era year: ${annotation}`
    );
  });
  it("年間を年度範囲として要求しない", () => {
    expect(
      checkTranslationNumbers("令和8年度から3年間", "unrelated English").some(
        (message) => message.startsWith("Missing ordered era range")
      )
    ).toBe(false);
  });
});

describe("午後の時刻と分の検査", () => {
  it.each([
    ["18時", "6 p.m."],
    ["22時", "10 p.m."],
    ["17時30分", "5:30 p.m."],
    ["17時5分", "5:05 p.m."],
    ["17時0分", "5:00 p.m."],
    ["9時〜17時", "9 a.m. to 5 p.m."],
    ["3時間", "3 hours"],
    ["17時間", "17 hours"],
    ["30分間", "30 minutes"],
    ["午前17時", "17 o'clock"],
    ["午後17時", "17 o'clock"],
    ["12時", "12 o'clock"],
  ])("%s の正しい表記を通す", (source, target) => {
    expect(checkTranslationNumbers(source, target)).toEqual([]);
  });
  it.each([
    ["18時", "8 p.m."],
    ["17時30分", "5 p.m."],
    ["17時30分", "5:45 p.m."],
    ["17時5分", "5:50 p.m."],
    ["22時", "22 o'clock"],
  ])("%s の時刻の誤りを検出する", (source, target) => {
    expect(checkTranslationNumbers(source, target)).toContain(
      `Missing translated time: ${source}`
    );
  });
  it.each(Array.from({ length: 11 }, (_, i) => i + 13))(
    "%i時を12時間表記で検査する",
    (hour) => {
      expect(checkTranslationNumbers(`${hour}時`, `${hour - 12} p.m.`))
        .toEqual([]);
      expect(checkTranslationNumbers(`${hour}時`, `${hour} o'clock`))
        .toContain(`Missing translated time: ${hour}時`);
    }
  );
  it("重複する時刻には出現回数分の英訳を要求する", () => {
    expect(checkTranslationTimes("18時、18時", "6 p.m.")).toEqual([
      "Missing translated time: 18時",
    ]);
    expect(checkTranslationNumbers("18時、18時", "6 p.m.")).toContain(
      "Missing translated time: 18時"
    );
  });
  it("重複する時刻の英訳を一つずつ消費する", () => {
    expect(checkTranslationTimes("18時、18時", "6 p.m. … 6 p.m."))
      .toEqual([]);
    expect(checkTranslationNumbers("18時、18時", "6 p.m. … 6 p.m."))
      .toEqual([]);
  });
  it("時刻の英数字を一度だけ消費する", () => {
    expect(checkTranslationGeneralNumbers("17時5分", "5:05 p.m. and 5:05 p.m."))
      .toContain("Unmatched English number: 05");
    expect(checkTranslationNumbers("17時5分、100件", "5:05 p.m., 99 cases"))
      .toContain("Missing source number: 100");
  });
});

describe("議決の認定と行政上の認定", () => {
  it.each([
    "認定こども園", "認定マンション", "要支援認定", "認定調査",
    "要除却等認定マンション", "要介護・要支援認定者数", "介護認定調査の実施",
    "認定第1号", "支給認定証", "出入国管理及び難民認定法",
  ])("行政用語 %s に議決のラベルを要求しない", (source) => {
    expect(checkTranslationTerminology(source, "An administrative term."))
      .toEqual([]);
    expect(
      checkTranslationTerminology(source, "They were not certified as needing care.")
    ).toEqual([]);
    expect(checkTranslationTerminology(source, "The settlement was certified."))
      .toContain("Unexpected completed certification claim");
  });
  it.each([
    "要支援と認定されました。", "施設として認定した。", "支援対象に認定しました。",
  ])("行政上の動詞 %s を議決とみなさない", (source) => {
    expect(
      checkTranslationTerminology(source, "They were certified as needing support.")
    ).toEqual([]);
  });
  it.each([
    "議会で認定されました。", "提出され、認定された。", "提出され、認定されました。",
    "議会は認定した。", "議会が認定しました。", "「認定」", "認定。",
  ])("議決の %s はラベルを要求する", (source) => {
    expect(checkTranslationTerminology(source, "It was certified (認定)."))
      .toEqual([]);
    expect(checkTranslationTerminology(source, "It seeks certification."))
      .toContain("Missing result term: certified (認定)");
  });
  it.each([
    "提出され、認定。", "（議決結果）認定。", "結果」認定。",
  ])("句読点・括弧の後の %s も議決ラベルを要求する", (source) => {
    expect(checkTranslationTerminology(source, "It was certified (認定)."))
      .toEqual([]);
    expect(checkTranslationTerminology(source, "It was approved."))
      .toEqual(["Missing result term: certified (認定)"]);
  });
  it.each([
    "認定", "| 議決結果 | 認定 |", "議決結果：認定", "議決結果:認定",
    " 認定 ", "認定。", "認定\n", "|認定|",
  ])("単独の %s を議決結果として検査する", (source) => {
    expect(checkTranslationTerminology(source, "It was certified (認定)."))
      .toEqual([]);
    expect(checkTranslationTerminology(source, "It seeks certification."))
      .toEqual(["Missing result term: certified (認定)"]);
  });
  it.each([
    "認定された決算です。", "区長が認定された事業者", "認定第1号",
    "要支援認定。", "認定：", "認定:その他",
  ])("単独でない %s には議決ラベルを要求しない", (source) => {
    expect(checkTranslationTerminology(source, "An administrative term."))
      .toEqual([]);
    expect(checkTranslationTerminology(source, "certified (認定)"))
      .toContain("Unexpected result term: certified (認定)");
  });
  it("行政用語に追加された議決結果を検出する", () => {
    expect(checkTranslationTerminology("認定こども園", "certified (認定)"))
      .toContain("Unexpected result term: certified (認定)");
  });
});

describe("可決・否決のラベルと否定", () => {
  it.each([
    "議決結果も「可決」ではなく「承認」と表記されます。",
    "承認案件の議決は「可決」ではなく「承認」です。",
    "議決結果は可決ではなく承認です。",
    "可決されず、継続審査となりました。",
    "可決されなかった。",
    "可決しなかった。",
  ])("%s の否定やメタ言及に可決ラベルを要求しない", (source) => {
    expect(
      checkTranslationTerminology(source, "The result is recorded as approved, not as passed.")
    ).toEqual([]);
    expect(checkTranslationResults(source, "passed (可決)")).toContain(
      "Unexpected result term: passed (可決)"
    );
  });
  it.each([
    "本会議は、異議なしと認めて、委員会審査報告のとおり可決しました。",
    "議決結果は「可決」でした。",
    "「可決」ではなく「承認」と書かれましたが、本会議は可決しました。",
  ])("%s の実際の可決にはラベルを要求する", (source) => {
    expect(checkTranslationTerminology(source, "It was approved.")).toEqual([
      "Missing result term: passed (可決)",
    ]);
    expect(checkTranslationTerminology(source, "It was passed (可決).")).toEqual([]);
  });
  it.each([
    ["議決結果は「否決」でした。", "It was rejected (否決)."],
    ["議決結果は「可決」でした。", "It was passed (可決)."],
    ["原案可決", "passed as originally proposed (原案可決)"],
    [
      "継続審査となりました。",
      "The bill has not been passed; it was carried over for continued review.",
    ],
    ["議決結果は「否決」でした。", "It was not passed: it was rejected (否決)."],
  ])("%s の結果を正しく区別する", (source, target) => {
    expect(checkTranslationTerminology(source, target)).toEqual([]);
  });
  it.each([
    [
      "否決", "passed (可決)",
      ["Missing result term: rejected (否決)", "Unexpected result term: passed (可決)"],
    ],
    [
      "原案可決", "passed as originally proposed (原案可決); passed (可決)",
      ["Unexpected result term: passed (可決)"],
    ],
    [
      "可決", "passed as originally proposed (原案可決)",
      ["Missing result term: passed (可決)"],
    ],
    [
      "原案可決", "It has not been passed as originally proposed (原案可決).",
      ["Negated result conflicts with the source result"],
    ],
    [
      "可決", "It has not been passed (可決).",
      ["Negated result conflicts with the source result"],
    ],
    [
      "記述なし", "It was not passed.",
      ["Negated result conflicts with the source result"],
    ],
    [
      "議決結果は「否決」でした。", "The bill was not rejected (否決).",
      ["Negated result conflicts with the source result"],
    ],
    [
      "可決、継続審査", "It has not been passed (可決).",
      ["Negated result conflicts with the source result"],
    ],
    [
      "認定。否決", "It was not certified (認定); rejected (否決).",
      ["Negated result conflicts with the source result"],
    ],
  ])("%s の結果の矛盾を検出する", (source, target, messages) => {
    const problems = checkTranslationTerminology(source, target);
    for (const message of messages) expect(problems).toContain(message);
  });
  it("複合語だけでは平文の可決を要求しない", () => {
    expect(checkTranslationResults("修正可決", "")).toEqual([
      "Unsupported result word: add an explicit result mapping before translation",
    ]);
    expect(
      checkTranslationResults(
        "原案可決、可決",
        "passed as originally proposed (原案可決); passed (可決)"
      )
    ).toEqual([]);
  });
});

describe("引用例外の完全一致", () => {
  it.each([
    "Bill Summaries and Deliberation Results extra",
    "Another document with five words",
  ])("未登録の資料名 %s を例外にしない", (title) => {
    expect(checkTranslationQuotations(`"${title}"`)).toContain(
      "First inline quotation must be followed by (our translation)"
    );
    expect(checkTranslationQuotations(`"${title}" (our translation)`)).toEqual([]);
  });
});

describe("quotation attribution rules", () => {
  const first = '"the design work spans two fiscal years"';
  const second = '"it cannot be split into separate contracts"';
  const long = "(our translation; the same applies to the quotations below)";
  it("accepts one short marker for a single quotation", () => {
    expect(checkTranslationQuotations(`${first} (our translation)`)).toEqual(
      []
    );
  });
  it("accepts one long marker after the first of several quotations", () => {
    expect(checkTranslationQuotations(`${first} ${long}; ${second}`)).toEqual(
      []
    );
  });
  it("accepts a semantic quotation shorter than the mechanical threshold", () => {
    expect(
      checkTranslationQuotations('"designated housing" (our translation)')
    ).toEqual([]);
  });
  it.each([
    ["missing marker", `${first}; ${second}`],
    ["marker after the second quotation", `${first}; ${second} ${long}`],
    ["repeated marker", `${first} ${long}; ${second} ${long}`],
    [
      "short marker before later quotations",
      `${first} (our translation); ${second}`,
    ],
    [
      "missing block marker",
      `${first} ${long}\n> A translated block without attribution.\n`,
    ],
    [
      "short marker before a later block",
      `${first} (our translation)\n> A block (our translation)\n`,
    ],
  ])("rejects %s", (_name, target) => {
    expect(checkTranslationQuotations(target)).not.toEqual([]);
  });
  it("引用がない本文のインライン注記を検出する", () => {
    expect(checkTranslationQuotations("Text (our translation)")).toContain(
      "Unexpected inline quotation marker"
    );
  });
  it("does not count an earlier block as a quotation below", () => {
    expect(
      checkTranslationQuotations(
        `> Earlier block (our translation)\n\n${first} (our translation)`
      )
    ).toEqual([]);
  });
  it("exempts only the explicit document title and UI label", () => {
    expect(
      checkTranslationQuotations(
        '"Bill Summaries and Deliberation Results," and "Detailed"'
      )
    ).toEqual([]);
    expect(
      checkTranslationQuotations('"Another document with five words"')
    ).not.toEqual([]);
  });
  it("checks a summary independently from the content marker", () => {
    const source = { title: "題", summary: "引用文", content: "# 題" };
    const translated = { title: "Title", summary: first, content: "# Title" };
    expect(
      checkTranslation(source, translated).some((p) =>
        p.startsWith("summary: First inline")
      )
    ).toBe(true);
  });
});

describe("real-data regression mutations", () => {
  it.each([
    [
      r8_3GianKey(63),
      " It was passed as originally proposed (原案可決).",
      "summary: Unexpected result term: passed as originally proposed (原案可決)",
    ],
    [
      r8_3NinteiKey(1),
      " The council certified (認定) it.",
      "summary: Unexpected result term: certified (認定)",
    ],
  ])("原文の要約にない議決結果だけを検出する: %s", (slug, added, message) => {
    const { source, translated } = realPair(slug);
    expect(
      checkTranslation(source, {
        ...translated,
        summary: translated.summary + added,
      })
    ).toEqual([message]);
  });
  it("認定案件の題名から認定要求が消えたことだけを検出する", () => {
    const { source, translated } = realPair(r8_3NinteiKey(1));
    const title = translated.title.replace("Certification of", "").trim();
    expect(title).not.toBe(translated.title);
    expect(
      checkTranslation(source, {
        ...translated,
        title,
        content: translated.content.replace(`# ${translated.title}`, `# ${title}`),
      })
    ).toEqual(["title: Missing requested certification term"]);
  });
  it("認定結果の定型表記がない追加文だけを検出する", () => {
    const { source, translated } = realPair(r8_3NinteiKey(1));
    expect(
      checkTranslation(source, {
        ...translated,
        content: `${translated.content}\n\nIt has been certified by auditors.`,
      })
    ).toEqual([
      "content: Completed certification must use the canonical result label",
    ]);
  });
  it.each([
    73, 74, 75,
  ])("rejects wrong and reversed fiscal range endpoints for Bill %i", (number) => {
    const { source, translated } = realPair(r8_3GianKey(number));
    for (const changed of ["2027–2033", "2032–2027"]) {
      const target = translated.summary.replace("2027–2032", changed);
      expect(target).not.toBe(translated.summary);
      expect(checkTranslationNumbers(source.summary, target)).toContain(
        "Missing ordered era range: 2027–2032"
      );
    }
    const body = translated.content.replace(
      "2027 (Reiwa 9) through 2032 (Reiwa 14)",
      "2032 (Reiwa 14) through 2027 (Reiwa 9)"
    );
    expect(body).not.toBe(translated.content);
    expect(checkTranslationNumbers(source.content, body)).toContain(
      "Missing ordered era range: 2027–2032"
    );
    const wrongEra = translated.content.replace(
      "2032 (Reiwa 14)",
      "2033 (Reiwa 14)"
    );
    expect(checkTranslationNumbers(source.content, wrongEra)).toContain(
      "Mismatched era year: 2033 (Reiwa 14)"
    );
  });
  it("rejects reversed monetary range endpoints and current/revised columns", () => {
    const { source, translated } = realPair(r8_3GianKey(63));
    for (const [original, reversed] of [
      ["¥22,800–¥27,200", "¥27,200–¥22,800"],
      ["¥42,000 | ¥45,700", "¥45,700 | ¥42,000"],
    ]) {
      const target = translated.content.replace(original, reversed);
      expect(target).not.toBe(translated.content);
      expect(
        checkTranslationNumbers(source.content, target).some((p) =>
          p.includes("ordered table amounts")
        )
      ).toBe(true);
    }
  });
  it.each([
    [
      r8_3GianKey(63),
      "passed as originally proposed",
      "not passed as originally proposed",
    ],
    [r8_3NinteiKey(1), "was certified", "was not certified"],
  ])("rejects negated outcomes in %s", (slug, from, to) => {
    const { source, translated } = realPair(slug);
    const target = translated.content.replace(from, to);
    expect(target).not.toBe(translated.content);
    expect(checkTranslationTerminology(source.content, target)).toContain(
      "Negated result conflicts with the source result"
    );
  });
  it("rejects a granted certification substituted for the request in the summary", () => {
    const { source, translated } = realPair(r8_3NinteiKey(1));
    const target = translated.summary.replace(
      "This item seeks council certification of",
      "The council granted certification of"
    );
    expect(target).not.toBe(translated.summary);
    expect(checkTranslationTerminology(source.summary, target)).toContain(
      "Missing requested certification action: seeks certification / whether to certify"
    );
  });
  it("rejects a certified claim substituted for whether to certify in the body", () => {
    const { source, translated } = realPair(r8_3NinteiKey(1));
    const target = translated.content.replace(
      /The council votes on whether to certify this settlement\./,
      "The council has certified this settlement."
    );
    expect(target).not.toBe(translated.content);
    expect(checkTranslationTerminology(source.content, target)).toContain(
      "Missing requested certification action: seeks certification / whether to certify"
    );
  });
  it.each([
    "不認定",
    "修正可決",
  ])("fails loudly on unsupported result word %s", (result) => {
    const { source, translated } = realPair(r8_3GianKey(63));
    const changedSource = source.content.replace("原案可決", result);
    expect(changedSource).not.toBe(source.content);
    expect(
      checkTranslationTerminology(changedSource, translated.content)
    ).toContain(
      "Unsupported result word: add an explicit result mapping before translation"
    );
  });
  it("accepts 17時 as 5 p.m. and rejects a wrong hour in the real text", () => {
    const { source, translated } = realPair(r8_3GianKey(64));
    const target = translated.content;
    expect(source.content).toContain("17時〜翌7時");
    expect(checkTranslationNumbers(source.content, target)).toEqual([]);
    const wrong = target.replace("5 p.m.", "6 p.m.");
    expect(wrong).not.toBe(target);
    expect(checkTranslationNumbers(source.content, wrong)).toContain(
      "Missing translated time: 17時"
    );
  });
});

describe("translation numeric checks", () => {
  it.each([
    ["216万8,065円", "¥2,168,065"],
    ["5億1,473万4千円", "514,734,000 yen"],
    ["33万円", "¥330,000"],
    ["令和9〜14年度", "fiscal 2027–2032 (Reiwa 9–14)"],
    ["第14条の2、44番1号、△17", "Article 14-2, address 44-1, -17"],
    ["22,800〜27,200円", "¥22,800–¥27,200"],
    ["514,734千円", "514,734 thousand yen"],
    ["514,734千円", "¥514,734,000"],
    ["10億円", "¥1 billion"],
    ["1億2千万円", "¥120 million"],
    ["100,000円", "¥100,000 (about ¥0.10 million)"],
    ["1,235,000円", "¥1,235,000 (about ¥1.24 million)"],
    ["約2億9,256万円", "about ¥292.56 million"],
    ["約2億9,256万円", "an approximate amount"],
    [
      "第67号、平成18年度、9月、100件",
      "No. 67, fiscal 2006, September, 100 cases",
    ],
    ["昭和22年法律第67号", "昭和22年法律第67号"],
    ["令和8年10月15日", "October 15, 2026 (Reiwa 8)"],
    ["平成元年10月15日", "October 15, 1989"],
    ["2026年（令和8年）9月16日", "September 16, 2026 (Reiwa 8)"],
    ["9月16日〜10月15日", "September 16 to October 15"],
    ["△3,711千円、△231円、△17", "-3,711 thousand yen, -231 yen, -17"],
  ])("accepts %s → %s", (source, target) => {
    expect(checkTranslationNumbers(source, target)).toEqual([]);
  });

  it.each([
    ["216万8,065円", "¥216,806.5", "Missing exact amount"],
    ["33万円", "¥33,000", "Missing exact amount"],
    [
      "令和9〜14年度",
      "fiscal 2027–2033 (Reiwa 9–14)",
      "Unmatched English number",
    ],
    [
      "第14条の2、44番1号、△17",
      "Article 14-2, address 44-1, 17",
      "Negative numbers",
    ],
    ["22,800〜27,200円", "¥22,800–¥27,000", "Missing exact amount"],
    ["514,734千円", "514,734 yen", "Missing exact amount"],
    ["10億円", "¥1.1 billion", "Unmatched English amount"],
    ["100,000円", "¥100,000 (about ¥0.11 million)", "Unmatched English amount"],
    ["約2億9,256万円", "about ¥292.55 million", "Unmatched English amount"],
    ["100件", "10 cases", "Missing source number"],
    ["第67号", "No. 67 and 99", "Unmatched English number"],
    ["令和8年10月15日", "October 15, 2025", "Missing translated date"],
    [
      "9月16日〜10月15日",
      "September 16 to November 15",
      "Missing translated period",
    ],
    ["△3,711千円", "3,711 thousand yen", "Negative numbers"],
    ["△3,711千円", "−3,711 thousand yen", "Use ASCII"],
    ["△3,711千円", "(3,711 thousand yen)", "Negative numbers"],
    ["△17、△17", "-17", "Negative numbers"],
  ])("rejects %s → %s", (source, target, error) => {
    expect(
      checkTranslationNumbers(source, target).some((problem) =>
        problem.includes(error)
      )
    ).toBe(true);
  });

  it("does not borrow amounts or dates from another field", () => {
    const problems = checkTranslation(
      { title: "33万円", summary: "100件", content: "# 33万円" },
      { title: "100 cases", summary: "¥330,000", content: "# 100 cases" }
    );
    expect(problems).toContain("title: Missing exact amount: 33万円");
    expect(problems).toContain("summary: Unmatched English amount: ¥330,000");
  });
});

describe("translation structure checks", () => {
  const source =
    "# 原題\n## 何が変わるのか\n### 細目\n| 項目 | 金額 |\n|---|---|\n| A | 1円 |\n- 項目\n> 引用\n## 分からないこと\n不明です。";
  const translated =
    "# Title\n## What changes\n### Details\n| Item | Amount |\n|---|---|\n| A | 1 yen |\n- Item\n> Quotation (our translation)\n## What the materials do not say\nUnknown.";
  it("accepts independent counts, mapped heading order and quoted attribution", () => {
    expect(checkTranslationStructure(source, translated, "Title")).toEqual([]);
  });
  it.each([
    ["| A | 1 yen |\n", "", "table rows"],
    ["### Details\n", "", "H3"],
    ["- Item\n", "", "list items"],
    ["> Quotation (our translation)\n", "", "quote lines"],
    [" (our translation)", "", "quotation"],
    ["## What changes", "## What the materials do not say", "H2 headings"],
    ["# Title", "# Another title", "Content H1"],
  ])("rejects missing or changed structure: %s", (from, to, problem) => {
    expect(
      checkTranslationStructure(
        source,
        translated.replace(from, to),
        "Title"
      ).some((value) => value.toLowerCase().includes(problem.toLowerCase()))
    ).toBe(true);
  });
  it("rejects an unmapped Japanese heading", () => {
    expect(
      checkTranslationStructure("# 題\n## 未知", "# Title\n## Unknown", "Title")
    ).toContain(
      "H2 headings must follow the canonical translations in source order"
    );
  });
  it("rejects exchanged H2 headings even when counts match", () => {
    const changed = translated
      .replace("## What changes", "## TEMP")
      .replace("## What the materials do not say", "## What changes")
      .replace("## TEMP", "## What the materials do not say");
    expect(checkTranslationStructure(source, changed, "Title")).not.toEqual([]);
  });
});

describe("translation terminology checks", () => {
  it.each([
    "title",
    "summary",
    "content",
  ] as const)("%s の用語違反を項目名付きで返す", (field) => {
    const source = { title: "題", summary: "概要", content: "# 題" };
    const translated = {
      title: "Title",
      summary: "Summary",
      content: "# Title",
    };
    source[field] = "新宿区議会";
    translated[field] = "Ward Assembly";
    expect(checkTranslation(source, translated)).toContain(
      `${field}: Forbidden institution name`
    );
  });

  it("distinguishes requested certification from a completed council result", () => {
    expect(
      checkTranslationTerminology(
        "決算の認定",
        "Certification of the settlement"
      )
    ).toEqual([]);
    expect(
      checkTranslationTerminology(
        "決算の認定",
        "The settlement was certified (認定)"
      )
    ).toContain("Unexpected completed certification claim");
    expect(
      checkTranslationTerminology(
        "認定を求める案件です。",
        "This item seeks certification."
      )
    ).toEqual([]);
    expect(
      checkTranslationTerminology(
        "認定されました。",
        "This item seeks certification."
      )
    ).toContain("Missing result term: certified (認定)");
    expect(
      checkTranslationTerminology(
        "要介護認定者数は不明。",
        "The number of people certified as needing care is unknown."
      )
    ).toEqual([]);
    expect(
      checkTranslationTerminology(
        "認定されました。",
        "It passed as originally proposed (原案可決)."
      )
    ).toContain("Missing result term: certified (認定)");
    expect(
      checkTranslationTerminology(
        "認定を求める案件です。",
        "This item seeks council certification."
      )
    ).toEqual([]);
    expect(
      checkTranslationTerminology(
        "決算の認定",
        "The settlement was certified (認定)."
      )
    ).toContain("Unexpected completed certification claim");
    expect(
      checkTranslationTerminology(
        "認定されました。",
        "This item seeks certification."
      )
    ).toContain("Missing result term: certified (認定)");
    expect(
      checkTranslationTerminology(
        "要介護認定者数は不明。",
        "The number of people certified as needing long-term care is unknown."
      )
    ).toEqual([]);
  });
  const names = Object.keys(TRANSLATION_PARLIAMENTARY_GROUPS);
  const bilingual = (name: string) =>
    `${TRANSLATION_PARLIAMENTARY_GROUPS[name as keyof typeof TRANSLATION_PARLIAMENTARY_GROUPS]} (${name})`;
  const source = `原案可決\n- 賛成（7会派）: ${names.slice(0, 7).join("、")}\n- 反対（2会派）: ${names.slice(7).join("、")}`;
  const translated = `passed as originally proposed (原案可決)\n- For (7 parliamentary groups): ${names.slice(0, 7).map(bilingual).join(", ")}\n- Against (2 parliamentary groups): ${names.slice(7).map(bilingual).join(", ")}`;
  it("原文にない会派を検出する", () => {
    expect(
      checkTranslationTerminology("会派の記載なし", bilingual(names[0]))
    ).toContain(`Unexpected parliamentary group: ${names[0]}`);
  });
  it.each(["For", "Against"])("%s 行の欠落を検出する", (stance) => {
    const target = translated.replace(`- ${stance} (`, `${stance} (`);
    expect(checkTranslationTerminology(source, target)).toContain(
      `Changed ${stance} rows`
    );
  });
  it("accepts the nine bilingual groups with original stance and order", () => {
    expect(checkTranslationTerminology(source, translated)).toEqual([]);
  });
  it("accepts certification and unanimous voting", () => {
    expect(
      checkTranslationTerminology(
        "認定。9会派すべてが賛成しました。",
        "certified (認定); all 9 parliamentary groups voted for it"
      )
    ).toEqual([]);
  });
  it.each([
    [
      "passed as originally proposed (原案可決)",
      "certified (認定)",
      "Missing result term: passed as originally proposed (原案可決)",
    ],
    [
      bilingual(names[0]),
      "a parliamentary group",
      `Missing bilingual parliamentary group: ${names[0]}`,
    ],
    [
      "For (7 parliamentary groups)",
      "For (6 parliamentary groups)",
      "Changed For parliamentary group count, membership, or order",
    ],
    [
      bilingual(names[0]),
      bilingual(names[7]),
      "Changed For parliamentary group count, membership, or order",
    ],
    [
      bilingual(names[0]),
      names[0],
      `Missing bilingual parliamentary group: ${names[0]}`,
    ],
  ])("結果・会派・賛否・会派数の変更を検出する: %s", (from, to, problem) => {
    expect(
      checkTranslationTerminology(source, translated.replace(from, to))
    ).toContain(problem);
  });
  it("rejects moving a group to the opposing stance while retaining every name", () => {
    const swapped = translated
      .replace(bilingual(names[0]), "TEMP")
      .replace(bilingual(names[7]), bilingual(names[0]))
      .replace("TEMP", bilingual(names[7]));
    expect(checkTranslationTerminology(source, swapped)).toContain(
      "Changed For parliamentary group count, membership, or order"
    );
  });
  it("rejects omission of the unanimous result", () => {
    expect(
      checkTranslationTerminology(
        "9会派すべてが賛成しました。",
        "The council voted for it."
      )
    ).toContain("Missing unanimous parliamentary group result");
  });
  it.each([
    "Ward Assembly",
    "WARD COUNCIL",
    "ward office",
  ])("rejects %s", (name) => {
    expect(checkTranslationTerminology("新宿区議会", name)).toContain(
      "Forbidden institution name"
    );
  });
});

describe("R8-4 の形式（H1なし・会派ごとの賛否行・棄権の注記）", () => {
  const source = {
    title: "題",
    summary: "案です。",
    content: `## どういう仕組みの話か

令和９年度の案です。月数は3.35月から4.9月、5.0月、1.775月、1.725月、2.65月です。12月の手当です。

## この議案のゆくえ

原案可決されました。

- 自民・参政クラブ: 賛成（○）
- 新宿未来の会: 賛成（○）
- 現役世代に優しい新宿: 反対（×）
- 新宿区議会立憲フォーラム: 賛成（○）

新宿未来の会の欄は賛成（○）で、「1人棄権」と注記されています。

誰が棄権したかは、このPDFに載っていません。`,
  };
  const note =
    'The entry for Shinjuku Mirai no Kai (新宿未来の会) is For (○), with the note "1 abstention" (1人棄権).';
  const unknown = "This PDF does not say who abstained.";
  const translated = {
    title: "Title",
    summary: "This is a bill.",
    content: `## What this is about

This is for fiscal 2027 (Reiwa 9). The months go from 3.35 to 4.9, 5.0, 1.775, 1.725 and 2.65. It is the December allowance.

## What happened to this bill

It was passed as originally proposed (原案可決).

- LDP and Sanseito Club (自民・参政クラブ): For (○)
- Shinjuku Mirai no Kai (新宿未来の会): For (○)
- Shinjuku for the Working Generation (現役世代に優しい新宿): Against (×)
- Rikken Forum, Shinjuku City Council (新宿区議会立憲フォーラム): For (○)

${note}

${unknown}`,
  };
  const ldp = "- LDP and Sanseito Club (自民・参政クラブ): For (○)\n";
  const mirai = "- Shinjuku Mirai no Kai (新宿未来の会): For (○)\n";
  const rows = "Position rows must match";

  it("正しい訳を通す", () => {
    expect(checkTranslation(source, translated)).toEqual([]);
  });

  it.each([
    ["賛否の反転", "優しい新宿): Against (×)", "優しい新宿): For (○)", rows],
    ["会派行の脱落", ldp, "", rows],
    ["会派行の重複", ldp, ldp + ldp, rows],
    ["会派行の順序", ldp + mirai, mirai + ldp, rows],
    ["会派名の組違い", "Rikken Forum, Shinjuku City Council", "Update Shinjuku", rows],
    ["棄権注記の脱落", note, "", "Abstention sentence"],
    ["棄権者不明の脱落", unknown, "", "Abstention sentence"],
    ["定型文以外の棄権の記述", unknown, `${unknown} Two members of Komeito abstained.`, "Unexpected abstention claim"],
    ["3.35月の脱落", "from 3.35 to", "to", "Missing source number: 3.35"],
    ["4.9月の変更", "4.9,", "4.8,", "Missing source number: 4.9"],
    ["5.0月の脱落", " 5.0,", "", "Missing source number: 5.0"],
    ["1.775月の脱落", " 1.775,", "", "Missing source number: 1.775"],
    ["1.725月の変更", "1.725", "1.752", "Missing source number: 1.725"],
    ["2.65月の脱落", " and 2.65", "", "Missing source number: 2.65"],
    ["全角の年度の誤り", "fiscal 2027 (Reiwa 9)", "fiscal 2028 (Reiwa 10)", "Unmatched English number: 2028"],
    ["下線形式のH1の追加", "## What this", "Title\n===\n\n## What this", "setext"],
    ["下線形式のH2の追加", "## What this", "Title\n---\n\n## What this", "setext"],
    ["月数の入れ替え", "3.35 to 4.9", "4.9 to 3.35", "Month counts"],
    ["字下げしたH1の追加", "## What this", " # Title\n\n## What this", "must not add an H1"],
    ["H1の追加", "## What this", "# Title\n## What this", "must not add an H1"],
  ])("%s を検出する", (_name, from, to, problem) => {
    const content = translated.content.replace(from, to);
    expect(content).not.toBe(translated.content);
    expect(
      checkTranslation(source, { ...translated, content }).some((p) =>
        p.includes(problem)
      )
    ).toBe(true);
  });

  it.each([note, unknown, "One member abstained."])(
    "原文にない棄権の記述を検出する: %s",
    (sentence) => {
      expect(
        checkTranslationTerminology("新宿未来の会", `Shinjuku Mirai no Kai (新宿未来の会) ${sentence}`)
      ).toContain("Unexpected abstention claim");
    }
  );

  it("改称前後の会派名を双方向で取り違えない", () => {
    const oldName =
      "Shinjuku for the Working Generation, Tax Cut Group (現役世代に優しい新宿・減税の会)";
    const newName = "Shinjuku for the Working Generation (現役世代に優しい新宿)";
    expect(checkTranslationGroups("現役世代に優しい新宿・減税の会", oldName)).toEqual([]);
    expect(checkTranslationGroups("現役世代に優しい新宿", newName)).toEqual([]);
    expect(checkTranslationGroups("現役世代に優しい新宿・減税の会", newName)).toHaveLength(2);
    expect(checkTranslationGroups("現役世代に優しい新宿", oldName)).toHaveLength(2);
  });

  it.each([
    ["金額", checkTranslationAmounts, "３３万円", "¥330,000", "¥33,000"],
    ["時刻", checkTranslationTimes, "１８時", "6 p.m.", "8 p.m."],
    [
      "日付", checkTranslationDates, "令和９年４月１日",
      "April 1, 2027", "April 1, 2028",
    ],
  ] as const)(
    "全角数字の%sを半角と同じに照合する",
    (_name, check, original, correct, wrong) => {
      expect(check(original, correct)).toEqual([]);
      expect(check(original, wrong)).not.toEqual([]);
    }
  );

  it("繰り返される支給月数の1か所だけの誤りを検出する", () => {
    const original = "4.9月から5.0月になります。令和8年度は5.0月です。";
    const correct = "It changes from 4.9 to 5.0. For fiscal 2026, it is 5.0.";
    expect(checkTranslationGeneralNumbers(original, correct)).toEqual([]);
    expect(
      checkTranslationGeneralNumbers(original, correct.replace("is 5.0", "is 4.9"))
    ).toEqual(["Month counts must match the source values and order"]);
  });

  it("対応表にない会派の行を通さない", () => {
    expect(
      checkTranslationTerminology("- 未知の会: 賛成（○）", "- Unknown: For (○)")
    ).toContain("Unmapped parliamentary group: 未知の会");
  });
});
