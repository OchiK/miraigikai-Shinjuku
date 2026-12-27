import {
  TRANSLATION_ABSTENTION_SENTENCES,
  TRANSLATION_PARLIAMENTARY_GROUPS,
  TRANSLATION_PARLIAMENTARY_GROUPS_R8_4,
  TRANSLATION_POSITIONS,
  TRANSLATION_QUOTATION_EXEMPTIONS,
  TRANSLATION_HEADINGS,
  TRANSLATION_RESULTS,
  TRANSLATION_ERAS,
} from "./translation-terms";

type TextFields = { title: string; summary: string; content: string };
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const JAPANESE_ERAS = TRANSLATION_ERAS.map((era) => era.japanese).join("|");
const ENGLISH_ERAS = TRANSLATION_ERAS.map((era) => era.english).join("|");
const ERA_YEAR = "(元|\\d+)";
const ERA_RANGE = new RegExp(
  `(${JAPANESE_ERAS})${ERA_YEAR}(?:年度?)?(?:[〜～]|から)` +
    `(?:(${JAPANESE_ERAS}))?${ERA_YEAR}(?:年度|年(?!間))`,
  "g"
);

const NEGATED_POSITIVE_RESULT =
  /\b(?:not|never)\s+(?:been\s+)?(?:passed\b|certified\b(?!\s+as\b))|\b(?:passed|certified(?!\s+as\b))\s+neither\b/i;
const NEGATED_REJECTION_RESULT =
  /\b(?:not|never)\s+(?:been\s+)?rejected\b/i;

function eraYear(value: string): number {
  return value === "元" ? 1 : Number(value);
}

function eraByJapanese(japanese: string) {
  const era = TRANSLATION_ERAS.find((era) => era.japanese === japanese);
  if (!era) throw new Error(`Unknown era: ${japanese}`);
  return era;
}

function westernYear(japanese: string, year: number): number {
  return eraByJapanese(japanese).base + year;
}

function eraRanges(source: string) {
  return [...source.matchAll(ERA_RANGE)].map((match) => ({
    firstEra: match[1],
    firstYear: eraYear(match[2]),
    lastEra: match[3] ?? match[1],
    lastYear: eraYear(match[4]),
  }));
}

/** Validate against the remaining field; consume each matched English span once. */
function translatedTimes(source: string, translated: string) {
  const problems: string[] = [];
  let remainingTarget = translated;
  const remainingSource = source.replace(
    /(?<![\d])(?<!午前)(?<!午後)(1[3-9]|2[0-3])時(?:(\d+)分)?(?![\d分間])/g,
    (token, hour: string, minute: string | undefined) => {
      const minutes = minute === undefined ? "" : `:${minute.padStart(2, "0")}`;
      const expected = new RegExp(
        String.raw`\b${Number(hour) - 12}${minutes} p\.m\.`,
        "i"
      );
      const match = remainingTarget.match(expected);
      if (!match) {
        problems.push(`Missing translated time: ${token}`);
        return token;
      }
      remainingTarget = remainingTarget.replace(match[0], "");
      return "";
    }
  );
  return { source: remainingSource, translated: remainingTarget, problems };
}

const MONEY = /(?:約\s*)?\d[\d,]*(?:[億万千](?:\d[\d,]*)?)*円/g;
const NUMBER = /\d[\d,]*(?:\.\d+)?/g;

function digits(value: string): string {
  return value.replace(/,/g, "");
}

function japaneseYen(value: string): bigint {
  let total = 0n;
  let group = 0n;
  for (const part of value.matchAll(/([\d,]+)?(億|万|千)|([\d,]+)/g)) {
    const n = BigInt(digits(part[1] ?? part[3] ?? "0"));
    if (part[2] === "千") group += n * 1000n;
    else if (part[2] === "億" || part[2] === "万") {
      total += (group + n) * (part[2] === "億" ? 100000000n : 10000n);
      group = 0n;
    } else group += n;
  }
  return total + group;
}

type EnglishMoney = {
  text: string;
  coefficient: bigint;
  denominator: bigint;
  unit: bigint;
  scaled: boolean;
};

function englishMoney(text: string): EnglishMoney[] {
  const amounts: EnglishMoney[] = [];
  // A currency prefix or suffix is required; a bare number cannot stand in for yen.
  const pattern =
    /¥\s*([\d,]+(?:\.\d+)?)(?:\s*(thousand|million|billion)\b)?(?:\s+yen\b)?|([\d,]+(?:\.\d+)?)\s*(thousand|million|billion)?\s+yen\b/gi;
  for (const match of text.matchAll(pattern)) {
    const value = digits(match[1] ?? match[3]);
    const unitName = (match[2] ?? match[4] ?? "").toLowerCase();
    const places = value.split(".")[1]?.length ?? 0;
    amounts.push({
      text: match[0],
      coefficient: BigInt(value.replace(".", "")),
      denominator: 10n ** BigInt(places),
      unit:
        { thousand: 1000n, million: 1000000n, billion: 1000000000n }[
          unitName
        ] ?? 1n,
      scaled: unitName === "million" || unitName === "billion",
    });
  }
  return amounts;
}

function exactYen(amount: EnglishMoney, yen: bigint): boolean {
  return amount.coefficient * amount.unit === yen * amount.denominator;
}

function roundedYen(amount: EnglishMoney, yen: bigint): boolean {
  // Integer arithmetic makes half-up rounding independent of floating-point error.
  const rounded =
    (yen * amount.denominator * 2n + amount.unit) / (2n * amount.unit);
  return rounded === amount.coefficient;
}

/** 原文の全角数字だけを半角にする（ほかの文字は正規化しない）。 */
function foldDigits(source: string): string {
  return source.replace(/[０-９]/g, (digit) =>
    String.fromCharCode(digit.charCodeAt(0) - 0xfee0)
  );
}

function normalizeYenRanges(source: string): string {
  // Japanese can share 円 across a range: both endpoints are monetary amounts.
  return foldDigits(source).replace(/([\d,]+)([〜～])(?=[\d,]+円)/g, "$1円$2");
}

function translationMoney(source: string, translated: string) {
  return {
    sourceMoney: [...source.matchAll(MONEY)].map((match) => ({
      text: match[0],
      yen: japaneseYen(match[0]),
      approximate: match[0].startsWith("約"),
    })),
    targetMoney: englishMoney(translated),
  };
}

/** Same-field numeric checks; each sub-check is also independently callable. */
export function checkTranslationNumbers(
  source: string,
  translated: string
): string[] {
  return [
    ...checkTranslationAmounts(source, translated),
    ...checkTranslationGeneralNumbers(source, translated),
    ...checkTranslationDates(source, translated),
    ...checkTranslationTimes(source, translated),
    ...checkTranslationTableOrder(source, translated),
  ];
}

export function checkTranslationAmounts(
  source: string,
  translated: string
): string[] {
  source = normalizeYenRanges(source);
  const problems: string[] = [];
  const { sourceMoney, targetMoney } = translationMoney(source, translated);
  for (const amount of sourceMoney.filter((amount) => !amount.approximate)) {
    if (!targetMoney.some((target) => exactYen(target, amount.yen))) {
      problems.push(`Missing exact amount: ${amount.text}`);
    }
  }
  for (const amount of targetMoney) {
    if (
      !sourceMoney.some(
        (sourceAmount) =>
          exactYen(amount, sourceAmount.yen) ||
          (amount.scaled && roundedYen(amount, sourceAmount.yen))
      )
    ) {
      problems.push(`Unmatched English amount: ${amount.text}`);
    }
  }

  return problems;
}

export function checkTranslationGeneralNumbers(
  source: string,
  translated: string
): string[] {
  source = normalizeYenRanges(source);
  const problems: string[] = [];
  const { sourceMoney, targetMoney } = translationMoney(source, translated);
  const allowed = new Set<string>();
  for (const range of eraRanges(source)) {
    allowed.add(String(westernYear(range.firstEra, range.firstYear)));
    allowed.add(String(westernYear(range.lastEra, range.lastYear)));
  }
  for (const amount of sourceMoney) {
    allowed.add(amount.yen.toString());
    // The untranslated coefficient in N thousand yen is also a valid source number.
    const thousand = amount.text.match(/^(?:約\s*)?([\d,]+)千円$/);
    if (thousand) allowed.add(digits(thousand[1]));
  }
  for (const match of source.matchAll(
    new RegExp(String.raw`(${JAPANESE_ERAS})(元|\d+)年`, "g")
  )) {
    allowed.add(
      String(westernYear(match[1], eraYear(match[2])))
    );
    if (match[2] !== "元") allowed.add(match[2]);
  }
  const times = translatedTimes(source, translated);
  const nonMoneySource = times.source.replace(MONEY, "");
  const required = [
    ...nonMoneySource
      .replace(ERA_RANGE, (range) => range.includes("から") ? "" : range)
      .replace(
        new RegExp(String.raw`(?:${JAPANESE_ERAS})(?:元|\d+)年(?:度)?`, "g"),
        ""
      )
      // 3.35月 のような月数は暦の月ではないので、小数部を消さずに照合する。
      .replace(/(?<![\d.])\d+月/g, "")
      .matchAll(NUMBER),
  ]
    .map((match) => digits(match[0]))
    .filter((n) => n.replace(".", "").length >= 2);
  for (const match of nonMoneySource.matchAll(NUMBER))
    allowed.add(digits(match[0]));
  const nonMoneyTarget = targetMoney.reduce(
    (text, amount) => text.replace(amount.text, ""),
    times.translated
  );
  const targetNumbers = [...nonMoneyTarget.matchAll(NUMBER)].map((match) =>
    digits(match[0])
  );
  for (const n of required) {
    if (!targetNumbers.includes(n))
      problems.push(`Missing source number: ${n}`);
  }
  for (const n of targetNumbers.filter((n) => n.replace(".", "").length >= 2)) {
    if (!allowed.has(n)) problems.push(`Unmatched English number: ${n}`);
  }

  // 支給月数は同じ値が繰り返されるので、有無ではなく出現順の並びごと照合する。
  const months = [...source.matchAll(/(\d+\.\d+)月/g)].map((m) => m[1]);
  const translatedMonths = [
    ...nonMoneyTarget.matchAll(/(?<![\d.,])\d+\.\d+(?![\d.]*\s*(?:%|percent))/g),
  ].map((m) => m[0]);
  if (
    months.length > 0 &&
    JSON.stringify(months) !== JSON.stringify(translatedMonths)
  )
    problems.push("Month counts must match the source values and order");

  const minus = (text: string, pattern: RegExp) =>
    [...text.matchAll(pattern)].map((match) => digits(match[1])).sort();
  if (
    JSON.stringify(minus(source, /△([\d,]+)/g)) !==
    JSON.stringify(minus(translated, /(?<![\p{L}\d])-([\d,]+)/gu))
  ) {
    problems.push(
      "Negative numbers must preserve △N as -N (including multiplicity)"
    );
  }
  if (/[−▲△]\s*\d/.test(translated))
    problems.push("Use ASCII - for negative numbers");

  return problems;
}

export function checkTranslationDates(
  source: string,
  translated: string
): string[] {
  source = foldDigits(source);
  const problems: string[] = [];
  const dates = new RegExp(
    String.raw`(?:(${JAPANESE_ERAS})(元|\d+)年|` +
      String.raw`(\d{4})年（(?:${JAPANESE_ERAS})(?:元|\d+)年）)(\d+)月(\d+)日`,
    "g"
  );
  for (const match of source.matchAll(dates)) {
    const year = match[3]
      ? Number(match[3])
      : westernYear(match[1], eraYear(match[2]));
    const expected = `${MONTHS[Number(match[4]) - 1]} ${Number(match[5])}, ${year}`;
    if (!translated.includes(expected))
      problems.push(`Missing translated date: ${expected}`);
  }
  for (const match of source.matchAll(/(\d+)月(\d+)日[〜～](\d+)月(\d+)日/g)) {
    const expected = `${MONTHS[Number(match[1]) - 1]} ${Number(match[2])} to ${MONTHS[Number(match[3]) - 1]} ${Number(match[4])}`;
    if (!translated.includes(expected))
      problems.push(`Missing translated period: ${expected}`);
  }
  // Both annotations, when present, belong to their own endpoint.
  for (const range of eraRanges(source)) {
    const first = westernYear(range.firstEra, range.firstYear);
    const last = westernYear(range.lastEra, range.lastYear);
    const annotation = (japanese: string, year: number) => {
      const english = eraByJapanese(japanese).english;
      return String.raw`(?: \(${english} ${year}\))?`;
    };
    const pair = new RegExp(
      `${first}${annotation(range.firstEra, range.firstYear)}` +
        String.raw`\s*(?:[–—〜～-]|through|to)\s*(?:fiscal\s+)?${last}\b` +
        annotation(range.lastEra, range.lastYear),
      "i"
    );
    if (!pair.test(translated))
      problems.push(`Missing ordered era range: ${first}–${last}`);
  }
  for (const match of translated.matchAll(
    new RegExp(String.raw`(\d{4}) \((${ENGLISH_ERAS}) (\d+)\)`, "g")
  )) {
    const base = TRANSLATION_ERAS.find((era) => era.english === match[2])?.base;
    if (Number(match[1]) !== (base ?? 0) + Number(match[3]))
      problems.push(`Mismatched era year: ${match[0]}`);
  }
  return problems;
}

export function checkTranslationTimes(
  source: string,
  translated: string
): string[] {
  return translatedTimes(foldDigits(source), translated).problems;
}

export function checkTranslationTableOrder(
  source: string,
  translated: string
): string[] {
  source = normalizeYenRanges(source);
  const problems: string[] = [];
  // Preserve current → revised amounts and range endpoints in each table cell.
  const sourceRows = source.match(/^\s*\|.*\|\s*$/gm) ?? [];
  const targetRows = translated.match(/^\s*\|.*\|\s*$/gm) ?? [];
  for (let row = 0; row < sourceRows.length; row++) {
    const original = sourceRows[row].split("|");
    const target = (targetRows[row] ?? "").split("|");
    for (let cell = 0; cell < original.length; cell++) {
      const amounts = [...original[cell].matchAll(MONEY)]
        .filter((m) => !m[0].startsWith("約"))
        .map((m) => japaneseYen(m[0]));
      const translatedAmounts = englishMoney(target[cell] ?? "");
      const ordered = /[〜～→]/.test(original[cell]);
      let position = 0;
      for (const amount of amounts) {
        const next = translatedAmounts.findIndex(
          (candidate, index) =>
            (!ordered || index >= position) && exactYen(candidate, amount)
        );
        if (next < 0) {
          problems.push(
            `Changed ordered table amounts: row ${row + 1}, cell ${cell}`
          );
          break;
        }
        position = next + 1;
      }
    }
  }
  return problems;
}

function headings(text: string, level: number): string[] {
  return [...text.matchAll(new RegExp(`^ {0,3}#{${level}} (.+)$`, "gm"))].map(
    (match) => match[1]
  );
}

/** Count each Markdown structure independently, then check mapped H2 order and H1/title. */
export function checkTranslationStructure(
  source: string,
  translated: string,
  translatedTitle: string
): string[] {
  const problems: string[] = [];
  for (const [name, pattern] of [
    ["H1", /^ {0,3}# /gm],
    ["H2", /^ {0,3}## /gm],
    ["H3", /^ {0,3}### /gm],
    ["table rows", /^\s*\|.*\|\s*$/gm],
    ["list items", /^\s*(?:[-*+] |\d+[.)] )/gm],
    ["quote lines", /^\s*>/gm],
  ] as const) {
    if (
      [...source.matchAll(pattern)].length !==
      [...translated.matchAll(pattern)].length
    ) {
      problems.push(`Changed count of ${name}`);
    }
  }
  const headingTerms: Readonly<Record<string, string | undefined>> =
    TRANSLATION_HEADINGS;
  const expected = headings(source, 2).map((heading) => headingTerms[heading]);
  if (
    expected.includes(undefined) ||
    JSON.stringify(expected) !== JSON.stringify(headings(translated, 2))
  ) {
    problems.push(
      "H2 headings must follow the canonical translations in source order"
    );
  }
  // 下線形式（=== / ---）の見出しは # の件数検査に掛からないため、使わせない。
  if (/^(?![ \t]*(?:[|>#]|[-*+] |$)).+\n {0,3}(?:=+|-+)[ \t]*$/m.test(translated))
    problems.push("Underlined (setext) headings are not allowed");
  // R8-4 の本文には H1 がない。原文にある場合だけ題名と同じ H1 を求める。
  if (headings(source, 1).length === 0) {
    if (headings(translated, 1).length > 0)
      problems.push("Content must not add an H1 absent from the source");
  } else if (
    JSON.stringify(headings(translated, 1)) !==
    JSON.stringify([translatedTitle])
  ) {
    problems.push("Content H1 must equal the translated title");
  }
  problems.push(...checkTranslationQuotations(translated));
  return problems;
}

/** 資料名・ラベルは明示した例外だけを除き、5語以上の引用を機械検査する。 */
export function checkTranslationQuotations(text: string): string[] {
  const problems: string[] = [];
  const short = "(our translation)";
  const long = "(our translation; the same applies to the quotations below)";
  const blocks = [...text.matchAll(/(?:^>.*(?:\n|$))+/gm)];
  for (const block of blocks) {
    if ((block[0].match(/\(our translation\)/g) ?? []).length !== 1)
      problems.push("Each block quotation needs one (our translation)");
  }
  const inlineText = text.replace(/(?:^>.*(?:\n|$))+/gm, (block) =>
    " ".repeat(block.length)
  );
  const quotations = [
    ...inlineText.matchAll(/"([^"\n]+)"|“([^”\n]+)”/g),
  ].filter((match) => {
    const words = (match[1] ?? match[2]).trim().split(/\s+/);
    const span = (match[1] ?? match[2]).replace(/[.,;:]$/, "");
    const hasMarker = inlineText
      .slice(match.index + match[0].length)
      .startsWith(" (our translation");
    return (
      (words.length >= 5 || hasMarker) &&
      !TRANSLATION_QUOTATION_EXEMPTIONS.some((exempt) => exempt.english === span)
    );
  });
  const markers = [
    ...inlineText.matchAll(
      /\(our translation(?:; the same applies to the quotations below)?\)/g
    ),
  ];
  if (quotations.length) {
    const first = quotations[0];
    const end = first.index + first[0].length;
    const hasLaterBlock = blocks.some((block) => block.index > end);
    const expected = quotations.length === 1 && !hasLaterBlock ? short : long;
    if (!inlineText.slice(end).startsWith(` ${expected}`))
      problems.push(`First inline quotation must be followed by ${expected}`);
    if (markers.length !== 1)
      problems.push(
        "Inline quotation marker must occur exactly once per field"
      );
  } else if (markers.length)
    problems.push("Unexpected inline quotation marker");
  return problems;
}

const ALL_GROUPS: Readonly<Record<string, string | undefined>> = {
  ...TRANSLATION_PARLIAMENTARY_GROUPS,
  ...TRANSLATION_PARLIAMENTARY_GROUPS_R8_4,
};

// 改称後の短い名前が旧称の一部になるため、長い名前から順に照合する。
const GROUP_NAME = new RegExp(
  Object.keys(ALL_GROUPS)
    .sort((a, b) => b.length - a.length)
    .join("|"),
  "g"
);

function groupsInOrder(text: string): string[] {
  return text.match(GROUP_NAME) ?? [];
}

/** Institution names, council outcomes and parliamentary groups. */
export function checkTranslationTerminology(
  source: string,
  translated: string
): string[] {
  return [
    ...(/ward assembly|ward council|ward office/i.test(translated)
      ? ["Forbidden institution name"]
      : []),
    ...checkTranslationResults(source, translated),
    ...checkTranslationGroups(source, translated),
    ...checkTranslationPositions(source, translated),
    ...checkTranslationAbstentions(source, translated),
  ];
}

export function checkTranslationResults(
  source: string,
  translated: string
): string[] {
  const problems: string[] = [];
  if (/不認定|修正可決/.test(source)) {
    problems.push(
      "Unsupported result word: add an explicit result mapping before translation"
    );
  }
  const resultSource = source.replace(
    /決算の認定|認定を求める|認定するかどうか/g,
    ""
  );
  const certification = new RegExp(
    "(?<![とに])(?<!として)認定(?:されました|された(?=。)|した|しました)|" +
      String.raw`「認定」|(?:^|[\s|：:])認定(?=$|[\s|。])|(?<![\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])認定(?=。)`,
    "u"
  ).test(resultSource);
  // Consume compound labels first, so their 可決 suffix is never a plain result.
  const resultWords: string[] =
    resultSource.match(/原案可決|修正可決|可決(?!」?ではなく|されず|されなかった|しなかった)|否決/g) ?? [];
  const hasResult = (japanese: string) =>
    japanese === "認定" ? certification : resultWords.includes(japanese);
  for (const [japanese, english] of Object.entries(TRANSLATION_RESULTS)) {
    if (hasResult(japanese) && !translated.includes(english))
      problems.push(`Missing result term: ${english}`);
    if (!hasResult(japanese) && translated.includes(english))
      problems.push(`Unexpected result term: ${english}`);
  }
  const positive =
    certification ||
    resultWords.some((word) => word === "原案可決" || word === "可決");
  const negativeContext = !positive && /否決|継続審査/.test(resultSource);
  if (
    (!negativeContext && NEGATED_POSITIVE_RESULT.test(translated)) ||
    (resultWords.includes("否決") &&
      NEGATED_REJECTION_RESULT.test(translated))
  )
    problems.push("Negated result conflicts with the source result");
  const requests = [
    ...source.matchAll(
      /[^。\n]*(?:認定を求める|認定するかどうか)[^。\n]*[。]?/g
    ),
  ];
  if (
    /決算の認定|認定を求める|認定するかどうか/.test(source) &&
    !/certification|whether to certify/i.test(translated)
  )
    problems.push("Missing requested certification term");
  // Compare request sentences in order; a completed result later in the body is valid.
  const englishSentences = translated.split(/(?<=[.!?])\s+/);
  let requestPosition = 0;
  for (const request of requests) {
    const whether = request[0].includes("認定するかどうか");
    const pattern = whether
      ? /\bwhether to certify\b/i
      : /\bseeks?\b[^.!?]*\bcertification\b/i;
    const found = englishSentences.findIndex(
      (sentence, index) => index >= requestPosition && pattern.test(sentence)
    );
    if (found < 0)
      problems.push(
        "Missing requested certification action: seeks certification / whether to certify"
      );
    else requestPosition = found + 1;
  }
  // Without an actual certification in Japanese, unlabelled granted-result claims are forbidden too.
  if (
    !certification &&
    /\b(?:was|has|is|were|had)\s+(?:been\s+)?certified\b(?!\s+as\b)|\b(?:granted|approved)\s+certification\b/i.test(
      translated
    )
  )
    problems.push("Unexpected completed certification claim");
  if (
    /\b(?:was|has|is|were|had)\s+(?:been\s+)?certified\b(?!\s+as\b)(?!\s*\(認定\))|\b(?:granted|approved)\s+certification\b/i.test(
      translated
    )
  )
    problems.push(
      "Completed certification must use the canonical result label"
    );
  return problems;
}

export function checkTranslationGroups(
  source: string,
  translated: string
): string[] {
  const problems: string[] = [];
  const sourceGroups = new Set(groupsInOrder(source));
  const targetGroups = new Set(groupsInOrder(translated));
  for (const [japanese, english] of Object.entries(ALL_GROUPS)) {
    if (
      sourceGroups.has(japanese) &&
      !translated.includes(`${english} (${japanese})`)
    ) {
      problems.push(`Missing bilingual parliamentary group: ${japanese}`);
    }
    if (!sourceGroups.has(japanese) && targetGroups.has(japanese))
      problems.push(`Unexpected parliamentary group: ${japanese}`);
  }
  for (const [japanese, english] of [
    ["賛成", "For"],
    ["反対", "Against"],
  ] as const) {
    const sourceRows = [
      ...source.matchAll(
        new RegExp(`^- ${japanese}（(\\d+)会派）: (.+)$`, "gm")
      ),
    ];
    const targetRows = [
      ...translated.matchAll(
        new RegExp(
          `^- ${english} \\((\\d+) parliamentary groups\\): (.+)$`,
          "gm"
        )
      ),
    ];
    if (sourceRows.length !== targetRows.length)
      problems.push(`Changed ${english} rows`);
    for (let i = 0; i < sourceRows.length; i++) {
      const original = sourceRows[i];
      const target = targetRows[i];
      if (
        !target ||
        original[1] !== target[1] ||
        Number(original[1]) !== groupsInOrder(original[2]).length ||
        JSON.stringify(groupsInOrder(original[2])) !==
          JSON.stringify(groupsInOrder(target[2]))
      ) {
        problems.push(
          `Changed ${english} parliamentary group count, membership, or order`
        );
      }
    }
  }
  if (
    source.includes("9会派すべてが賛成") &&
    !translated.includes("all 9 parliamentary groups voted for it")
  ) {
    problems.push("Missing unanimous parliamentary group result");
  }
  return problems;
}

/** 会派ごとに1行の賛否（`- 会派: 賛成（○）`）を、名称・賛否・順序まで照合する。 */
export function checkTranslationPositions(
  source: string,
  translated: string
): string[] {
  const problems: string[] = [];
  const expected: string[] = [];
  for (const [, group, position] of source.matchAll(
    /^- (.+): (賛成（○）|反対（×）)$/gm
  )) {
    const english = ALL_GROUPS[group];
    if (!english) {
      problems.push(`Unmapped parliamentary group: ${group}`);
      continue;
    }
    const label =
      TRANSLATION_POSITIONS[position as keyof typeof TRANSLATION_POSITIONS];
    expected.push(`- ${english} (${group}): ${label}`);
  }
  const actual = translated.match(/^- .+: (?:For \(○\)|Against \(×\))$/gm) ?? [];
  if (JSON.stringify(expected) !== JSON.stringify(actual))
    problems.push(
      "Position rows must match the source groups, positions and order"
    );
  return problems;
}

/** 棄権の注記は、原文にある回数だけ定型の訳文で書き、それ以外の棄権の記述は通さない。 */
export function checkTranslationAbstentions(
  source: string,
  translated: string
): string[] {
  const problems: string[] = [];
  const count = (text: string, part: string) => text.split(part).length - 1;
  let rest = translated;
  for (const [japanese, english] of Object.entries(
    TRANSLATION_ABSTENTION_SENTENCES
  )) {
    if (count(source, japanese) !== count(translated, english))
      problems.push(`Abstention sentence must match the source: ${english}`);
    if (source.includes(japanese)) rest = rest.replaceAll(english, "");
  }
  if (/\babst(?:ain|ention)/i.test(rest))
    problems.push("Unexpected abstention claim");
  return problems;
}

export function checkTranslation(
  source: TextFields,
  translated: TextFields
): string[] {
  const problems: string[] = [];
  for (const field of ["title", "summary", "content"] as const) {
    problems.push(
      ...checkTranslationNumbers(source[field], translated[field]).map(
        (p) => `${field}: ${p}`
      )
    );
    if (field !== "content")
      problems.push(
        ...checkTranslationQuotations(translated[field]).map(
          (p) => `${field}: ${p}`
        )
      );
    problems.push(
      ...checkTranslationTerminology(source[field], translated[field]).map(
        (p) => `${field}: ${p}`
      )
    );
  }
  return [
    ...problems,
    ...checkTranslationStructure(
      source.content,
      translated.content,
      translated.title
    ),
  ];
}
