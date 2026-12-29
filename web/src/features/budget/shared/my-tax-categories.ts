type CategoryNote = {
  number: number;
  kind: "service" | "reserve";
  name: { en: string };
  description: { ja: string; en: string };
  source: "expenditureFirst" | "expenditureSecond";
  sourcePages: readonly number[];
};

/** Printed pages in the FY2026 initial General Account Budget Explanatory Book. */
export const MY_TAX_CATEGORIES: readonly CategoryNote[] = [
  {
    number: 1,
    kind: "service",
    name: { en: "City council" },
    description: {
      ja: "区議会議員の報酬、本会議や委員会の運営、区議会の広報など",
      en: "Council members’ pay, council and committee meetings, and council public information.",
    },
    source: "expenditureFirst",
    sourcePages: [159],
  },
  {
    number: 2,
    kind: "service",
    name: { en: "General administration" },
    description: {
      ja: "庁舎の管理、広報、情報システム、税の事務、防災、選挙など",
      en: "City offices, public information, IT systems, tax administration, disaster preparedness, and elections.",
    },
    source: "expenditureFirst",
    sourcePages: [165, 169, 173, 177, 179, 183, 185],
  },
  {
    number: 3,
    kind: "service",
    name: { en: "Community and resident services" },
    description: {
      ja: "町会・自治会への支援、地域センターや特別出張所の運営、戸籍・住民登録、生涯学習・スポーツなど",
      en: "Support for neighborhood associations, operation of community centers and branch offices, family and resident registration, lifelong learning, and sports.",
    },
    source: "expenditureFirst",
    sourcePages: [191, 193, 195, 199, 205],
  },
  {
    number: 4,
    kind: "service",
    name: { en: "Culture, tourism, and business" },
    description: {
      ja: "文化・観光の振興、商店街や中小企業への支援、消費者相談、就労支援など",
      en: "Promotion of culture and tourism, support for shopping streets and small businesses, consumer advice, and employment support.",
    },
    source: "expenditureFirst",
    sourcePages: [209, 213, 221],
  },
  {
    number: 5,
    kind: "service",
    name: { en: "Social welfare" },
    description: {
      ja: "高齢者や障害のある人への支援、生活保護、介護保険の特別会計に回すお金など",
      en: "Support for older people and people with disabilities, public assistance, and transfers to the Long-Term Care Insurance special account.",
    },
    source: "expenditureFirst",
    sourcePages: [229, 233, 235, 241],
  },
  {
    number: 6,
    kind: "service",
    name: { en: "Children and families" },
    description: {
      ja: "保育、児童手当、子どもの医療費の助成、学童クラブ、児童館など",
      en: "Childcare, child allowances, help with children’s medical costs, after-school care, and children’s centers.",
    },
    source: "expenditureSecond",
    sourcePages: [249, 251, 255],
  },
  {
    number: 7,
    kind: "service",
    name: { en: "Health" },
    description: {
      ja: "健康診査やがん検診、予防接種、生活衛生、国民健康保険と後期高齢者医療の特別会計に回すお金など",
      en: "Health checkups, cancer screening, vaccinations, public hygiene, and transfers to the special accounts for National Health Insurance and medical care for older people.",
    },
    source: "expenditureSecond",
    sourcePages: [257, 261, 263],
  },
  {
    number: 8,
    kind: "service",
    name: { en: "Environment and waste" },
    description: {
      ja: "ごみの収集・処理、リサイクル、環境対策など",
      en: "Waste collection and disposal, recycling, and environmental measures.",
    },
    source: "expenditureSecond",
    sourcePages: [271, 273],
  },
  {
    number: 9,
    kind: "service",
    name: { en: "Roads, parks, and city planning" },
    description: {
      ja: "道路や公園の整備と管理、まちづくり、区立住宅、建物の耐震化の支援など",
      en: "Road and park improvements and maintenance, city planning, city-run housing, and support for earthquake retrofits.",
    },
    source: "expenditureSecond",
    sourcePages: [283, 289, 291, 295, 299, 301],
  },
  {
    number: 10,
    kind: "service",
    name: { en: "Education" },
    description: {
      ja: "区立の小中学校や幼稚園、特別支援学校の運営、学校給食、図書館など",
      en: "City-run elementary and junior high schools, kindergartens, a special needs school, school meals, and libraries.",
    },
    source: "expenditureSecond",
    sourcePages: [313, 315, 319, 321, 325, 327, 331],
  },
  {
    number: 11,
    kind: "reserve",
    name: { en: "Debt repayment" },
    description: {
      ja: "主に、区が借りたお金（特別区債）の返済と利子の支払い",
      en: "Mainly principal and interest payments on city bonds.",
    },
    source: "expenditureSecond",
    sourcePages: [334, 335],
  },
  {
    number: 12,
    kind: "reserve",
    name: { en: "Savings and other spending" },
    description: {
      ja: "ほとんどが、将来に備える基金（区の貯金）への積み立て",
      en: "Almost entirely deposits into the city’s reserve funds.",
    },
    source: "expenditureSecond",
    sourcePages: [336, 337],
  },
  {
    number: 13,
    kind: "reserve",
    name: { en: "Contingency" },
    description: {
      ja: "予算にない支出や予算を超える支出に備えるお金",
      en: "Money set aside for expenses the city did not budget for or that exceed the budget.",
    },
    source: "expenditureSecond",
    sourcePages: [338, 339],
  },
];
