import type { BudgetCategory, ExpenditureCategory } from "./types";

/**
 * 令和8年度 新宿区一般会計 当初予算（単位：千円）。
 *
 * 出典: 令和8年度新宿区一般会計予算説明書「歳入歳出予算事項別明細書 (1)総括」
 * 印刷ページ 32〜35。PDFのテキスト層は桁が崩れるため、ページ画像から転記し、
 * 次の3つで確かめた。
 * - 各行の「本年度 − 前年度 = 比較増減」と、財源内訳の合計
 * - 各列の合計と、印刷された合計欄（budget-data.test.ts で毎回検算する）
 * - 別のPDF（各会計予算「第1表 歳入歳出予算」）の款別の金額
 *
 * 年度を更新するときは、このファイルのほかに次も直す。
 * - budget-messages.ts の年度・ページ番号・分類の数
 * - budget-page-content.tsx のラベル「BUDGET · 2026」
 * - i18n/shared/ui-messages.ts の home.budget、seo の llms-txt.ts
 * - my-tax-categories.ts の日英解説と出典ページ、my-tax-messages.ts の出典案内
 * - 歳出PDFのページ番号のずれ（EXPENDITURE_PAGE_OFFSETS）
 * - 特別区民税の当初予算額と、税額通知・税額試算の公式ページ
 */
export const BUDGET_SOURCES = {
  /** 予算書の公式ページ */
  page: "https://www.city.shinjuku.lg.jp/kusei/zaisei01_000001_00017.html",
  /** 歳入歳出総括～歳入。sha256: 979dab6f189c0e11dcc5adf3fa6b97d8d51598ff29d36947699f5f8131eabfa1 */
  details: "https://www.city.shinjuku.lg.jp/content/000448145.pdf",
  /** 各会計予算（第1号議案・第1表）。sha256: 9ac11f1ab49f57b15d62fe9366d827297a94800fd205e2116fe720c0395050b9 */
  budget: "https://www.city.shinjuku.lg.jp/content/000448144.pdf",
  /** 歳出（款1〜5）。sha256: 39efc10fc8763d3d753ceacdcf74d86f5c12dc50d8824ec461a37ada5ffb5bf9 */
  expenditureFirst: "https://www.city.shinjuku.lg.jp/content/000448146.pdf",
  /** 歳出（款6〜13）。sha256: 1e09fca40b505b4a231531e9148c494de962d8b74a2d5a8bacf6f787eafc2c9d */
  expenditureSecond: "https://www.city.shinjuku.lg.jp/content/000448147.pdf",
} as const;

/** 印刷ページ − この値 = PDFのページ。歳出PDFの出典リンクに使う */
export const EXPENDITURE_PAGE_OFFSETS = {
  expenditureFirst: 157,
  expenditureSecond: 243,
} as const;

export const BUDGET_FISCAL_YEAR = { western: 2026, reiwa: 8, days: 365 };

/** 特別区民税（当初予算額、千円）。予算説明書 p. 37 の現年課税分と滞納繰越分。 */
export const RESIDENT_TAX_REVENUE = 54_943_041;

/** 関連議案を探すための件名の先頭 */
export const BUDGET_BILL_NAME_PREFIX = "令和8年度新宿区一般会計";

/** 当初予算を審議した定例会 */
export const BUDGET_SESSION_SLUG = "r8-1";

/** 印刷された合計欄の値 */
export const BUDGET_TOTALS = {
  current: 187_835_560,
  previous: 188_460_229,
  change: -624_669,
  funding: {
    general: 123_120_506,
    grants: 51_009_185,
    other: 11_262_869,
    bonds: 2_443_000,
  },
} as const;

export const REVENUE: readonly BudgetCategory[] = [
  {
    number: 1,
    name: "特別区税",
    current: 60_908_334,
    previous: 57_997_083,
    printedChange: 2_911_251,
  },
  {
    number: 2,
    name: "地方譲与税",
    current: 519_869,
    previous: 522_948,
    printedChange: -3_079,
  },
  {
    number: 3,
    name: "利子割交付金",
    current: 871_413,
    previous: 607_738,
    printedChange: 263_675,
  },
  {
    number: 4,
    name: "配当割交付金",
    current: 1_476_965,
    previous: 1_483_739,
    printedChange: -6_774,
  },
  {
    number: 5,
    name: "株式等譲渡所得割交付金",
    current: 2_964_464,
    previous: 1_806_055,
    printedChange: 1_158_409,
  },
  {
    number: 6,
    name: "地方消費税交付金",
    current: 16_312_002,
    previous: 14_441_089,
    printedChange: 1_870_913,
  },
  {
    number: 7,
    name: "自動車取得税交付金",
    current: 1,
    previous: 1,
    printedChange: 0,
  },
  {
    number: 8,
    name: "地方特例交付金",
    current: 293_617,
    previous: 94_016,
    printedChange: 199_601,
  },
  {
    number: 9,
    name: "特別区交付金",
    current: 33_103_000,
    previous: 32_213_000,
    printedChange: 890_000,
  },
  {
    number: 10,
    name: "交通安全対策特別交付金",
    current: 34_873,
    previous: 35_031,
    printedChange: -158,
  },
  {
    number: 11,
    name: "分担金及び負担金",
    current: 1_108_404,
    previous: 1_748_280,
    printedChange: -639_876,
  },
  {
    number: 12,
    name: "使用料及び手数料",
    current: 5_364_728,
    previous: 5_372_912,
    printedChange: -8_184,
  },
  {
    number: 13,
    name: "国庫支出金",
    current: 34_296_424,
    previous: 33_044_409,
    printedChange: 1_252_015,
  },
  {
    number: 14,
    name: "都支出金",
    current: 16_712_761,
    previous: 15_864_222,
    printedChange: 848_539,
  },
  {
    number: 15,
    name: "財産収入",
    current: 2_018_774,
    previous: 1_948_801,
    printedChange: 69_973,
  },
  {
    number: 16,
    name: "寄附金",
    current: 1_639_408,
    previous: 1_271_754,
    printedChange: 367_654,
  },
  {
    number: 17,
    name: "繰入金",
    current: 2_917_777,
    previous: 7_379_899,
    printedChange: -4_462_122,
  },
  {
    number: 18,
    name: "繰越金",
    current: 2_000_000,
    previous: 2_000_000,
    printedChange: 0,
  },
  {
    number: 19,
    name: "諸収入",
    current: 2_849_746,
    previous: 3_083_252,
    printedChange: -233_506,
  },
  {
    number: 20,
    name: "特別区債",
    current: 2_443_000,
    previous: 7_350_000,
    printedChange: -4_907_000,
  },
  {
    number: null,
    name: "環境性能割交付金",
    current: 0,
    previous: 196_000,
    printedChange: -196_000,
  },
];

export const EXPENDITURE: readonly ExpenditureCategory[] = [
  {
    number: 1,
    name: "議会費",
    current: 789_462,
    previous: 789_232,
    printedChange: 230,
    funding: {
      grants: 0,
      bonds: 0,
      other: 0,
      general: 789_462,
    },
  },
  {
    number: 2,
    name: "総務費",
    current: 17_338_365,
    previous: 14_688_660,
    printedChange: 2_649_705,
    funding: {
      grants: 827_783,
      bonds: 0,
      other: 1_451_740,
      general: 15_058_842,
    },
  },
  {
    number: 3,
    name: "地域振興費",
    current: 10_256_666,
    previous: 9_914_130,
    printedChange: 342_536,
    funding: {
      grants: 386_970,
      bonds: 1_194_000,
      other: 1_057_645,
      general: 7_618_051,
    },
  },
  {
    number: 4,
    name: "文化観光産業費",
    current: 5_061_883,
    previous: 6_193_147,
    printedChange: -1_131_264,
    funding: {
      grants: 285_580,
      bonds: 0,
      other: 57_183,
      general: 4_719_120,
    },
  },
  {
    number: 5,
    name: "福祉費",
    current: 49_684_657,
    previous: 48_566_752,
    printedChange: 1_117_905,
    funding: {
      grants: 27_578_965,
      bonds: 0,
      other: 253_750,
      general: 21_851_942,
    },
  },
  {
    number: 6,
    name: "子ども家庭費",
    current: 39_422_789,
    previous: 38_871_214,
    printedChange: 551_575,
    funding: {
      grants: 15_310_257,
      bonds: 50_000,
      other: 431_574,
      general: 23_630_958,
    },
  },
  {
    number: 7,
    name: "健康費",
    current: 17_372_674,
    previous: 19_059_332,
    printedChange: -1_686_658,
    funding: {
      grants: 3_770_406,
      bonds: 0,
      other: 1_234_488,
      general: 12_367_780,
    },
  },
  {
    number: 8,
    name: "環境清掃費",
    current: 10_983_940,
    previous: 10_119_606,
    printedChange: 864_334,
    funding: {
      grants: 82_882,
      bonds: 0,
      other: 888_169,
      general: 10_012_889,
    },
  },
  {
    number: 9,
    name: "土木費",
    current: 12_816_293,
    previous: 13_187_785,
    printedChange: -371_492,
    funding: {
      grants: 1_233_619,
      bonds: 645_000,
      other: 4_771_382,
      general: 6_166_292,
    },
  },
  {
    number: 10,
    name: "教育費",
    current: 19_004_593,
    previous: 20_718_249,
    printedChange: -1_713_656,
    funding: {
      grants: 1_532_723,
      bonds: 554_000,
      other: 341_060,
      general: 16_576_810,
    },
  },
  {
    number: 11,
    name: "公債費",
    current: 2_612_333,
    previous: 2_335_458,
    printedChange: 276_875,
    funding: {
      grants: 0,
      bonds: 0,
      other: 600_000,
      general: 2_012_333,
    },
  },
  {
    number: 12,
    name: "諸支出金",
    current: 2_191_905,
    previous: 3_716_664,
    printedChange: -1_524_759,
    funding: {
      grants: 0,
      bonds: 0,
      other: 175_878,
      general: 2_016_027,
    },
  },
  {
    number: 13,
    name: "予備費",
    current: 300_000,
    previous: 300_000,
    printedChange: 0,
    funding: {
      grants: 0,
      bonds: 0,
      other: 0,
      general: 300_000,
    },
  },
];
