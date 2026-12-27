import type { BillTranslationSeed } from "./bill-translations-data";
import { buildR8_4ItemKey } from "./shinjuku-r8-4-inventory";

// Reference translations of the composed Japanese normal entries for the 36
// mayor-submitted bills. Human approval belongs to Admin; these drafts do not
// establish reviewed or publication status. Councilor bills 15–20 are excluded
// until their Japanese is rewritten from the minutes.
const draft = {
  difficulty_level: "normal",
  locale: "en",
  status: "generated",
  model: "claude-opus-5-6",
  prompt_version: "r8-4-en-2026-12-27",
} as const;

const gian = (itemNumber: number) =>
  buildR8_4ItemKey({ itemType: "gian", itemNumber });

// 検査用の対応表（translation-terms.ts）から組み立てず、訳文として独立に書く。
// 同じ定数を使うと、対応表の誤りを検査で見つけられない。
const LDP = "LDP and Sanseito Club (自民・参政クラブ)";
const KOMEITO = "Komeito, Shinjuku City Council (新宿区議会公明党)";
const JCP =
  "Japanese Communist Party Group, Shinjuku City Council (日本共産党新宿区議会議員団)";
const MIRAI = "Shinjuku Mirai no Kai (新宿未来の会)";
const CDP =
  "Constitutional Democratic Party and Independents Club (立憲民主党・無所属クラブ)";
const ISHIN =
  "Japan Innovation Party, Shinjuku City Council Group (日本維新の会・新宿区議団)";
const WORKING = "Shinjuku for the Working Generation (現役世代に優しい新宿)";
const INOCHI = "Inochi no To Shinjuku (いのちの党 新宿)";
const RIKKEN = "Rikken Forum, Shinjuku City Council (新宿区議会立憲フォーラム)";
const GROUPS = [
  LDP,
  KOMEITO,
  JCP,
  MIRAI,
  CDP,
  ISHIN,
  WORKING,
  INOCHI,
  RIKKEN,
];

const positions = (against: string[]) =>
  GROUPS.map(
    (group) =>
      `- ${group}: ${against.includes(group) ? "Against (×)" : "For (○)"}`
  ).join("\n");

const SUBMITTED =
  "This bill was submitted to the fourth regular session of 2026 (Reiwa 8).";
const SESSION =
  "The session ran from November 27, 2026 (Reiwa 8) to December 11, 2026 (Reiwa 8).";
const RESULT =
  "According to the city's voting results page (updated December 11, 2026 (Reiwa 8)), the bill was passed as originally proposed (原案可決).";
const POSITIONS_INTRO =
  'The positions of the parliamentary groups in "Bill Summaries and Deliberation Results" are as follows.';
const VOTE_ABSENCE = `These are the positions of parliamentary groups.

The primary sources checked do not give the date of the vote or the votes of individual members of the groups.`;
const REASONS_ABSENCE =
  "The reasons for each parliamentary group's position, the debate, and the content of the committee examination cannot be confirmed.";
const ABSTENTION =
  'The entry for Shinjuku Mirai no Kai (新宿未来の会) is For (○), with the note "1 abstention" (1人棄権).';
const ABSTENTION_UNKNOWN = "This PDF does not say who abstained.";

/** 第81〜99号: 経過を1段落で書く原文。 */
const outcome = (against: string[] = []) => `## What happened to this bill

${SUBMITTED} ${SESSION} ${RESULT} ${POSITIONS_INTRO}

${positions(against)}

${VOTE_ABSENCE}`;

/** 第100〜116号: 経過を文ごとに段落で分ける原文。 */
const outcomeInParagraphs = (against: string[], abstention: boolean) =>
  `## What happened to this bill

${SUBMITTED}

${SESSION}

${RESULT}

${POSITIONS_INTRO}

${positions(against)}

${abstention ? `${ABSTENTION}\n\n` : ""}${VOTE_ABSENCE}`;

const unknowns = (items: string[], abstention = false) =>
  `## What the materials do not say

${items.map((item) => `- ${item}`).join("\n")}

${REASONS_ABSENCE}${abstention ? `\n${ABSTENTION_UNKNOWN}` : ""}`;

const NO_VOTE_DATE =
  "The voting results page does not give the date of the vote.";
const NO_PROMULGATION_DATE =
  "The materials do not give the specific date of promulgation.";
const NO_TAKE_HOME =
  "The materials do not give the amount each individual receives after taxes and other deductions.";
const NO_STAFF_IMPACT =
  "The materials do not give the specific effect on each staff member's pay.";
const NO_DUTIES_DIVISION =
  "The materials do not describe how specific duties will be divided after the position is introduced.";

const MANAGER_UNKNOWNS = unknowns([
  "The materials do not describe how the organization was selected or name any other applicants.",
  "The materials do not give the designated management fee.",
  "The materials do not describe the specific work the designated manager will do.",
]);

const FIRST_DAY = "April 1, 2027 (Reiwa 9)";
const THREE_YEARS = `from ${FIRST_DAY} to March 31, 2030 (Reiwa 12)`;
const FIVE_YEARS = `from ${FIRST_DAY} to March 31, 2032 (Reiwa 14)`;

type CommunityCenter = {
  number: number;
  source_hash: string;
  /** 英語名（日本語の施設名を添えない形） */
  name: string;
  japaneseName: string;
  address: string;
  /** 指定する団体（日本語名と英訳） */
  organization: string;
};

/** 第87〜92号: 「対象施設は…」の形で書かれた地域センター6件。 */
const communityCenterA = (c: CommunityCenter): BillTranslationSeed => ({
  ...draft,
  bill_slug: gian(c.number),
  source_hash: c.source_hash,
  title: `Appointing the designated manager of ${c.name}`,
  summary: `This bill entrusts the management of Shinjuku City ${c.name} to ${c.organization}. The designation period is ${THREE_YEARS}.`,
  content: `## What this is about

This bill appoints the designated manager (指定管理者) of Shinjuku City ${c.name} (${c.japaneseName}).

The designation is made under Article 244-2, paragraph 3 of the Local Autonomy Act so that the organization can manage a public facility.

## What changes (main changes)

The facility is Shinjuku City ${c.name}, located at ${c.address}.

The organization to be designated is ${c.organization}.

Its main office is at ${c.address}, inside Shinjuku City ${c.name}.

## When it starts

The designation period is ${THREE_YEARS}.

${outcome()}

${MANAGER_UNKNOWNS}`,
});

/** 第93〜96号: 「管理を行わせる指定管理者の指定案」の形で書かれた地域センター4件。 */
const communityCenterB = (c: CommunityCenter): BillTranslationSeed => ({
  ...draft,
  bill_slug: gian(c.number),
  source_hash: c.source_hash,
  title: `Appointing the designated manager of Shinjuku City ${c.name}`,
  summary: `This bill makes ${c.organization} the designated manager of Shinjuku City ${c.name}, with a designation period ${THREE_YEARS}.`,
  content: `## What this is about

This bill appoints the designated manager (指定管理者) that will manage Shinjuku City ${c.name} (${c.japaneseName}).

The legal basis is Article 244-2, paragraph 3 of the Local Autonomy Act.

## What changes (main changes)

Shinjuku City ${c.name} is located at ${c.address}.

The organization to be designated is ${c.organization}.

Its main office is at ${c.address}, inside Shinjuku City ${c.name}.

## When it starts

The designation period is ${THREE_YEARS}.

${outcome()}

${MANAGER_UNKNOWNS}`,
});

const MONTHLY_AMOUNTS_START =
  "The revised monthly amounts take effect on January 1, 2027 (Reiwa 9).";
const FISCAL_2026_ALLOWANCE =
  "The revised allowances for fiscal 2026 (Reiwa 8) take effect on the date of promulgation and apply from December 1, 2026 (Reiwa 8).";
const LATER_ALLOWANCE =
  "The revised allowances for fiscal 2027 (Reiwa 9) and later take effect on April 1, 2027 (Reiwa 9).";
const END_OF_TERM_MONTHS = `The number of months paid per year for the end-of-term allowance (期末手当) increases from 3.35 to 3.45.

The end-of-term allowance for December of fiscal 2026 (Reiwa 8) is 1.775 months.

For fiscal 2027 (Reiwa 9) and later, the end-of-term allowance is 1.725 months in both June and December.`;

export const r8_4BillTranslationsWithBillSlug: BillTranslationSeed[] = [
  {
    ...draft,
    bill_slug: gian(81),
    source_hash:
      "v1:fcd4eb3dec7c923b771a703113ebdfb93490255bfe30f567de0e4859f94f680d",
    title: "Bill No. 81: General Account supplementary budget (No. 6)",
    summary:
      "This proposed supplementary budget adds 50,442 thousand yen to the General Account, bringing the total to 192,740,503 thousand yen.",
    content: `## Total and size of the budget

This is General Account supplementary budget No. 6 for fiscal 2026 (Reiwa 8).

It adds 50,442 thousand yen to both revenue and expenditure, bringing the revised total of each to 192,740,503 thousand yen.

## What the money is for

- Deposit in the Natsume Soseki Memorial Facility Development Fund (夏目漱石記念施設整備基金): 121 thousand yen.

- Construction of the Waseda Minamicho Community Mutual Support Center (早稲田南町地域ささえあい館, provisional name) (design and other contracted services): 5,747 thousand yen.

- Deposit in the Children's Future Fund (子ども未来基金): 321 thousand yen.

- Development of a private nursery school (design and other contracted services): 22,592 thousand yen.

- Demolition of the Waseda Minamicho Nursery School branch (早稲田南町保育園分園) (contracted demolition design): 2,268 thousand yen.

- Construction of the Waseda Minamicho Children's Hall (早稲田南町児童館) (design and other contracted services): 19,393 thousand yen.

### Payments in later years

The following 4 debt-burden commitments (債務負担行為) are added.

### Contracted design and other services for construction of the Waseda Minamicho Community Mutual Support Center (provisional name)

The period is fiscal 2027 (Reiwa 9) to fiscal 2028 (Reiwa 10), and the ceiling is 16,584 thousand yen.

### Contracted design and other services for development of a private nursery school

The period is fiscal 2027 (Reiwa 9) to fiscal 2028 (Reiwa 10), and the ceiling is 65,191 thousand yen.

### Contracted demolition design for the Waseda Minamicho Nursery School branch

The period is fiscal 2027 (Reiwa 9), and the ceiling is 3,401 thousand yen.

### Contracted design and other services for construction of the Waseda Minamicho Children's Hall

The period is fiscal 2027 (Reiwa 9) to fiscal 2028 (Reiwa 10), and the ceiling is 55,962 thousand yen.

## Where the money comes from

- Donations: 442 thousand yen.

- Balance carried forward (繰越金): 50,000 thousand yen.

${outcome()}

${unknowns([
  "The materials do not give the completion or opening date of each facility.",
  "The materials do not describe how users will apply.",
])}`,
  },
  {
    ...draft,
    bill_slug: gian(82),
    source_hash:
      "v1:307130591427040b3b1693b810e81ffebcd3c0e9cf9d7642490005dcc8ecd032",
    title:
      "Bill No. 82: National Health Insurance Special Account supplementary budget (No. 2)",
    summary:
      "This proposed supplementary budget adds 13,849 thousand yen to the National Health Insurance Special Account, bringing the total to 38,350,072 thousand yen.",
    content: `## Total and size of the budget

This is National Health Insurance Special Account supplementary budget No. 2 for fiscal 2026 (Reiwa 8).

It adds 13,849 thousand yen to both revenue and expenditure, bringing the revised total of each to 38,350,072 thousand yen.

## What the money is for

It adds 13,849 thousand yen in response to an increase in actual refunds of insurance premiums.

## Where the money comes from

The funding source is 13,849 thousand yen carried forward from the previous fiscal year.

${outcome()}

${unknowns([
  "The materials do not give the number of people receiving refunds.",
  "The materials do not say when refunds will be made.",
])}`,
  },
  {
    ...draft,
    bill_slug: gian(83),
    source_hash:
      "v1:e9ee0ffbf7d5fa706d005c3c9690be8a3a9f5b28f1715b1680dff1aa6873c16f",
    title:
      "Merging the functions of the Children and Child-Rearing Council into the Next-Generation Development Council",
    summary:
      "This bill merges the functions of the Children and Child-Rearing Council into the Next-Generation Development Council and also changes the maximum number of members.",
    content: `## What this is about

This ordinance bill merges the functions of the Shinjuku City Children and Child-Rearing Council (新宿区子ども・子育て会議) into the Shinjuku City Next-Generation Development Council (新宿区次世代育成協議会).

> "Because it is necessary to merge the functions performed by the Shinjuku City Children and Child-Rearing Council into the Shinjuku City Next-Generation Development Council" (our translation)

## What changes (main changes)

- It transfers the submission of opinions on setting the user capacity of specified education and childcare facilities and specified community-based childcare services.

- It transfers the submission of opinions on matters such as drawing up the plan for child and child-rearing support services.

- It transfers the investigation and deliberation of how child and child-rearing support measures are being implemented.

The maximum number of members changes from 43 to 45. The maximum changes from 3 to 4 for people with relevant academic knowledge and experience, and from 8 to 9 for people involved in education, health, welfare and related fields.

It repeals the Shinjuku City Children and Child-Rearing Council Ordinance (Shinjuku City Ordinance No. 18 of 2015 (Heisei 27)).

The supplementary provisions amend the ordinance on remuneration and reimbursement of expenses for members of Shinjuku City's affiliated bodies, deleting the entry for the Children and Child-Rearing Council.

## When it starts

The effective date is June 22, 2027 (Reiwa 9).

However, the provision on preparatory acts in paragraph 3 of the supplementary provisions takes effect on the date of promulgation. Procedures to appoint the members in Article 3, paragraph 3, items 1 and 6 as amended can also be carried out before the effective date.

${outcome([JCP, INOCHI])}

${unknowns([
  "The materials do not give the meeting schedule after the merger.",
  "The materials do not describe the specific practical steps for selecting members.",
])}`,
  },
  {
    ...draft,
    bill_slug: gian(84),
    source_hash:
      "v1:0687f7d5d8d2a2029b616ffd0151fce95a0c467704122c09b003f28dc05e1441",
    title: "Revising waste disposal fees",
    summary:
      "This bill revises waste disposal fees and the maximum charge for oversized waste.",
    content: `## What this is about

This ordinance bill revises the amounts of waste disposal fees.

> "Because it is necessary to revise the amounts of waste disposal fees" (our translation)

## What changes (main changes)

When household waste exceeds an average of 10 kg per day, the fee for each kilogram over that amount changes from ¥46 to ¥53.

For general waste from businesses, or industrial waste processed together with general waste, the fee per kilogram changes from ¥46 to ¥53. When paid waste disposal stickers are attached, the fee for each unit of up to 10 liters changes from ¥87 to ¥100.

For occupants or businesses that put out waste on a temporary basis, the fee per kilogram changes from ¥46 to ¥53. The charge for oversized waste is an amount set by regulation, and its maximum changes from ¥3,200 to ¥3,700.

## When it starts

The effective date is October 1, 2027 (Reiwa 9).

For oversized waste, the charge depends on the date the Mayor receives the request for collection and transport. The old charge applies to requests received before the effective date, and the new charge applies to requests received on or after it.

Old paid waste disposal stickers can be used until the day on which one month has passed, counting from the effective date. This is limited to stickers attached to general waste from businesses (excluding animal carcasses and human waste), or industrial waste processed together with general waste, that the Mayor collects and transports.

${outcome([JCP, INOCHI])}

${unknowns([
  "The materials do not give the basis for calculating the revised amounts or detailed reasons for the revision.",
  "The materials do not give the charge for each type of oversized waste, which is set by regulation.",
])}`,
  },
  {
    ...draft,
    bill_slug: gian(85),
    source_hash:
      "v1:d6139499c95237f20915528d4a92254513e05b11b4a59ccef6290e65ead51e69",
    title:
      "Contract to renovate mechanical equipment at Yotsuya Elementary School and Yotsuya Kodomoen",
    summary:
      "This bill authorizes a contract for ¥359,810,000 to renovate mechanical equipment and carry out other work at Yotsuya Elementary School and Yotsuya Kodomoen.",
    content: `## What this is about

This bill is for a construction contract to renovate mechanical equipment and carry out other work at Shinjuku City Yotsuya Elementary School (四谷小学校) and Yotsuya Kodomoen (四谷子ども園).

> "Because it is necessary to carry out mechanical equipment renovation and other work at Shinjuku City Yotsuya Elementary School and Yotsuya Kodomoen" (our translation)

## What changes (main changes)

The contract amount is ¥359,810,000.

The contract method is open competitive bidding with eligibility restrictions.

The contractor is 株式会社竹村コーポレーション. It is located at 1-chome 5-15, Wakaba, Shinjuku City, Tokyo, and its Representative Director is 今福浩之.

The contractor's capital is ¥100,000,000.

The work location is 2-chome 6, Yotsuya, Shinjuku City, Tokyo.

The expenditure items are in the fiscal 2026 (Reiwa 8) General Account: education expenditure, elementary school expenditure, building maintenance expenditure, construction contract expenditure; and children and family expenditure, children and family expenditure, children and family facilities expenditure, construction contract expenditure. A debt-burden commitment for fiscal 2027 (Reiwa 9) is also listed.

- Removal and new installation of GHP outdoor units and GHP indoor units.

- New installation of PAC outdoor units and PAC indoor units.

- Removal and new installation of total heat exchangers.

- Removal and new installation of supply and exhaust fans.

- Removal and new installation of air purifiers.

- Removal and new installation of pressurized water supply pumps and booster water supply pumps.

- Removal and new installation of groundwater drainage pumps.

- Building work and electrical work incidental to the above.

## When it starts

The provisional contract is dated October 19, 2026 (Reiwa 8) (Monday).

The formal contract is on the day after the date of the vote.

The construction period runs from the day after the formal contract is concluded to March 31, 2028 (Reiwa 10).

${outcome()}

${unknowns([
  "The materials do not describe the effect of the work on classes or childcare.",
  "The materials do not describe specifically how the facilities will be used during the work.",
])}`,
  },
  {
    ...draft,
    bill_slug: gian(86),
    source_hash:
      "v1:b19721c18d190c9fa4daf633ada296f78dddb4c374937af70a42af8cd30fe7ee",
    title:
      "Appointing the designated manager of the Shinjuku NPO Collaboration Promotion Center",
    summary: `This bill entrusts the management of the Shinjuku City Shinjuku NPO Collaboration Promotion Center to 街活性室・クリアソン新宿共同事業体 (Machikasseishitsu and Criacao Shinjuku joint venture). The designation period is ${FIVE_YEARS}.`,
    content: `## What this is about

This bill appoints the designated manager (指定管理者) of the Shinjuku City Shinjuku NPO Collaboration Promotion Center (新宿区立新宿NPO協働推進センター).

The designation is made under Article 244-2, paragraph 3 of the Local Autonomy Act so that the organization can manage a public facility.

## What changes (main changes)

The facility is the Shinjuku City Shinjuku NPO Collaboration Promotion Center, located at 4-chome 36-12, Takadanobaba, Shinjuku City, Tokyo.

The organization to be designated is 街活性室・クリアソン新宿共同事業体 (Machikasseishitsu and Criacao Shinjuku joint venture).

Its main office is at 1-chome 2-2-502, Sakasagawa, Konosu City, Saitama.

The members of the joint venture are its representative, 街活性室株式会社 (Machikasseishitsu K.K.), and 株式会社Criacao (Criacao K.K.).
The representative is located at 1-chome 2-2-502, Sakasagawa, Konosu City, Saitama. 株式会社Criacao (Criacao K.K.) is located at 2nd floor, Yotsuya Ekimae Building, 1-chome 4, Yotsuya, Shinjuku City, Tokyo.

## When it starts

The designation period is ${FIVE_YEARS}.

${outcome()}

${MANAGER_UNKNOWNS}`,
  },
  communityCenterA({
    number: 87,
    source_hash:
      "v1:4a832b79355740c953ac3ec0d12922eac75917d4201c3baaa2566ccdd16d99ba",
    name: "Yotsuya Community Center",
    japaneseName: "四谷地域センター",
    address: "87, Naitomachi, Shinjuku City, Tokyo",
    organization:
      "四谷地域センター運営委員会 (Yotsuya Community Center operating committee)",
  }),
  communityCenterA({
    number: 88,
    source_hash:
      "v1:f25e5c857996ad2c3875c80f532f9e2a9f380e47b84ef12b121980c6e6c302a3",
    name: "Ushigome Tansu Community Center",
    japaneseName: "牛込簞笥地域センター",
    address: "15, Tansumachi, Shinjuku City, Tokyo",
    organization:
      "牛込簞笥地域センター管理運営委員会 (Ushigome Tansu Community Center management and operating committee)",
  }),
  communityCenterA({
    number: 89,
    source_hash:
      "v1:c91ca6c08e7517b705d6fcc116e698151ed776ccba4db0114ea7670cc954fdc5",
    name: "Enokicho Community Center",
    japaneseName: "榎町地域センター",
    address: "85, Wasedamachi, Shinjuku City, Tokyo",
    organization:
      "榎町地域センター管理運営委員会 (Enokicho Community Center management and operating committee)",
  }),
  communityCenterA({
    number: 90,
    source_hash:
      "v1:a4ecbfbd2c5e84536adcecf82954b0cfc2e00e8c61b51e5547d5e31b1e935ac0",
    name: "Wakamatsu Community Center",
    japaneseName: "若松地域センター",
    address: "12-6, Wakamatsucho, Shinjuku City, Tokyo",
    organization:
      "若松地域センター管理運営委員会 (Wakamatsu Community Center management and operating committee)",
  }),
  communityCenterA({
    number: 91,
    source_hash:
      "v1:fbb81d4e47f66617730daacdf33e001b6b3100a1ca78955356e49d5be3723c6c",
    name: "Okubo Community Center",
    japaneseName: "大久保地域センター",
    address: "2-chome 12-7, Okubo, Shinjuku City, Tokyo",
    organization:
      "大久保地域センター管理運営委員会 (Okubo Community Center management and operating committee)",
  }),
  communityCenterA({
    number: 92,
    source_hash:
      "v1:7a4c2d1baf955b2736b13f3df8db7f740bac4c5d789bb18421bc5d97e7a32839",
    name: "Totsuka Community Center",
    japaneseName: "戸塚地域センター",
    address: "2-chome 18-1, Takadanobaba, Shinjuku City, Tokyo",
    organization:
      "戸塚地域センター管理運営委員会 (Totsuka Community Center management and operating committee)",
  }),
  communityCenterB({
    number: 93,
    source_hash:
      "v1:91c37f367951acb110eae10b98c4dc0ef8d1debeb9d1374ae1974a1cecc80b07",
    name: "Ochiai Daiichi Community Center",
    japaneseName: "落合第一地域センター",
    address: "4-chome 6-7, Shimo-Ochiai, Shinjuku City, Tokyo",
    organization:
      "落合第一地域センター管理運営委員会 (Ochiai Daiichi Community Center management and operating committee)",
  }),
  communityCenterB({
    number: 94,
    source_hash:
      "v1:a6f0ae2782a09453e10ac09638f6c99405d72b396bfaeed2346bf9f50b8e6cc2",
    name: "Ochiai Daini Community Center",
    japaneseName: "落合第二地域センター",
    address: "4-chome 17-13, Naka-Ochiai, Shinjuku City, Tokyo",
    organization:
      "落合第二地域センター管理運営委員会 (Ochiai Daini Community Center management and operating committee)",
  }),
  communityCenterB({
    number: 95,
    source_hash:
      "v1:9ac1a0919606eae8abfd55f0db2058ab0e43dc5aec68a057f7e661514939eb5c",
    name: "Kashiwagi Community Center",
    japaneseName: "柏木地域センター",
    address: "2-chome 3-7, Kita-Shinjuku, Shinjuku City, Tokyo",
    organization:
      "柏木地域センター管理運営委員会 (Kashiwagi Community Center management and operating committee)",
  }),
  communityCenterB({
    number: 96,
    source_hash:
      "v1:74213544b22105e3a43d2cc95eab5453ce3d0b8d705adf420e26f4a0894dd352",
    name: "Tsunohazu Community Center",
    japaneseName: "角筈地域センター",
    address: "4-chome 33-7, Nishi-Shinjuku, Shinjuku City, Tokyo",
    organization:
      "角筈地域センター管理運営委員会 (Tsunohazu Community Center management and operating committee)",
  }),
  {
    ...draft,
    bill_slug: gian(97),
    source_hash:
      "v1:eb45bf3882955ce6d38d19ee73ba6676c3f3943e87fe77d8e4910d3fdb8caa68",
    title: "Appointing the designated manager of Shinjuku City Ayumi no Ie",
    summary: `This bill makes 社会福祉法人新宿区障害者福祉協会 (Shinjuku City Disability Welfare Association, a social welfare corporation) the designated manager of Shinjuku City Ayumi no Ie, with a designation period ${FIVE_YEARS}.`,
    content: `## What this is about

This bill appoints the designated manager (指定管理者) that will manage Shinjuku City Ayumi no Ie (新宿区立あゆみの家).

The legal basis is Article 244-2, paragraph 3 of the Local Autonomy Act.

## What changes (main changes)

Shinjuku City Ayumi no Ie is located at 1-chome 30-10, Nishi-Ochiai, Shinjuku City, Tokyo.

The organization to be designated is 社会福祉法人新宿区障害者福祉協会 (Shinjuku City Disability Welfare Association, a social welfare corporation).

Its main office is at 1st floor, FW Building, 3-chome 13-15, Nishi-Waseda, Shinjuku City, Tokyo.

## When it starts

The designation period is ${FIVE_YEARS}.

${outcome()}

${MANAGER_UNKNOWNS}`,
  },
  {
    ...draft,
    bill_slug: gian(98),
    source_hash:
      "v1:bfa9410e43b8ae97ad5a7c38405f93017c2a93eaf7a5911642040e3158ef862d",
    title:
      "Appointing the designated manager of Shinjuku City Hyakunincho Community Exchange Hall and Shinjuku City Hyakunincho Children's Hall",
    summary: `This bill makes 株式会社ポピンズエデュケア (Poppins Educare Inc.) the designated manager of Shinjuku City Hyakunincho Community Exchange Hall and Shinjuku City Hyakunincho Children's Hall, with a designation period ${FIVE_YEARS}.`,
    content: `## What this is about

This bill appoints the designated manager (指定管理者) that will manage Shinjuku City Hyakunincho Community Exchange Hall (新宿区立百人町地域交流館) and Shinjuku City Hyakunincho Children's Hall (新宿区立百人町児童館).

The legal basis is Article 244-2, paragraph 3 of the Local Autonomy Act.

## What changes (main changes)

Shinjuku City Hyakunincho Community Exchange Hall is located at 2-chome 18-21, Hyakunincho, Shinjuku City, Tokyo.

Shinjuku City Hyakunincho Children's Hall is located at 2-chome 18-21, Hyakunincho, Shinjuku City, Tokyo.

The organization to be designated is 株式会社ポピンズエデュケア (Poppins Educare Inc.).

Its main office is at 5-chome 6-6, Hiroo, Shibuya City, Tokyo.

## When it starts

The designation period is ${FIVE_YEARS}.

${outcome([WORKING, INOCHI])}

${MANAGER_UNKNOWNS}`,
  },
  {
    ...draft,
    bill_slug: gian(99),
    source_hash:
      "v1:d23b879d59f833105a602dddeea390d95a815b3c28d9c4a77dd1770849f55d37",
    title:
      "Appointing the designated manager of Shinjuku City Resident Gallery and Shinjuku City Environmental Learning Information Center",
    summary: `This bill makes 特定非営利活動法人新宿環境活動ネット (Shinjuku Environmental Activities Network, a specified nonprofit corporation) the designated manager of Shinjuku City Resident Gallery and Shinjuku City Environmental Learning Information Center, with a designation period ${FIVE_YEARS}.`,
    content: `## What this is about

This bill appoints the designated manager (指定管理者) that will manage Shinjuku City Resident Gallery (新宿区立区民ギャラリー) and Shinjuku City Environmental Learning Information Center (新宿区立環境学習情報センター).

The legal basis is Article 244-2, paragraph 3 of the Local Autonomy Act.

## What changes (main changes)

Shinjuku City Resident Gallery is located at 2-chome 11-4, Nishi-Shinjuku, Shinjuku City, Tokyo.

Shinjuku City Environmental Learning Information Center is located at 2-chome 11-4, Nishi-Shinjuku, Shinjuku City, Tokyo.

The organization to be designated is 特定非営利活動法人新宿環境活動ネット (Shinjuku Environmental Activities Network, a specified nonprofit corporation).

Its main office is at 6-chome 12-7-807, Nishi-Shinjuku, Shinjuku City, Tokyo.

## When it starts

The designation period is ${FIVE_YEARS}.

${outcome()}

${MANAGER_UNKNOWNS}`,
  },
  {
    ...draft,
    bill_slug: gian(100),
    source_hash:
      "v1:cf695d15c329dbb7afc8f1e5c5fc0f5de7750ec13ae52f9bd38544bd28fe11e5",
    title: "Bill No. 100: General Account supplementary budget (No. 7)",
    summary:
      "This proposed supplementary budget adds 956,741 thousand yen to the General Account, bringing the total to 193,697,244 thousand yen.",
    content: `## Total and size of the budget

This is General Account supplementary budget No. 7 for fiscal 2026 (Reiwa 8).

It adds 956,741 thousand yen to both revenue and expenditure, bringing the revised total of each to 193,697,244 thousand yen.

## What the money is for

This supplementary budget responds to the recommendation of the Special Wards Personnel Commission (特別区人事委員会) and also reflects revised remuneration for fiscal-year appointed staff (会計年度任用職員).

- City council expenditure: 1,673 thousand yen.

- General administration expenditure: 74,365 thousand yen.

- Community promotion expenditure: 84,340 thousand yen.

- Culture, tourism and industry expenditure: 27,222 thousand yen.

- Welfare expenditure: 131,396 thousand yen.

- Children and family expenditure: 222,534 thousand yen.

- Health expenditure: 108,032 thousand yen.

- Environment and sanitation expenditure: 67,963 thousand yen.

- Civil engineering expenditure: 82,686 thousand yen.

- Education expenditure: 156,530 thousand yen.

## Where the money comes from

- National government disbursements: 5,638 thousand yen.

- Tokyo Metropolitan Government disbursements: 1,998 thousand yen.

- Transfers from the Fiscal Adjustment Fund: 173,909 thousand yen.

- Balance carried forward (繰越金): 775,196 thousand yen.

${outcomeInParagraphs([], true)}

${unknowns([NO_STAFF_IMPACT, NO_VOTE_DATE], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(101),
    source_hash:
      "v1:1771345b93df6b1bad514a811d6b3e6f69c088df0c61527035a6ba98c1937101",
    title:
      "Bill No. 101: National Health Insurance Special Account supplementary budget (No. 3)",
    summary:
      "This proposed supplementary budget adds 30,049 thousand yen to the National Health Insurance Special Account, bringing the total to 38,380,121 thousand yen.",
    content: `## Total and size of the budget

This is National Health Insurance Special Account supplementary budget No. 3 for fiscal 2026 (Reiwa 8).

It adds 30,049 thousand yen to both revenue and expenditure, bringing the revised total of each to 38,380,121 thousand yen.

## What the money is for

It provides for personnel costs arising from adjustments to actual staffing and current pay (現員現給) and from pay revisions and related changes, and for personnel costs arising from revised remuneration and related changes for fiscal-year appointed staff (会計年度任用職員).

- General administration expenditure: 30,049 thousand yen.

## Where the money comes from

- Transfers from the General Account (transfers for staff salaries and related costs): 30,049 thousand yen.

${outcomeInParagraphs([], true)}

${unknowns([NO_STAFF_IMPACT, NO_VOTE_DATE], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(102),
    source_hash:
      "v1:e262df0518bbc129c0f8a115438576d3d0b2845fc437cea035c7cba5ca7b8710",
    title:
      "Bill No. 102: Long-Term Care Insurance Special Account supplementary budget (No. 3)",
    summary:
      "This proposed supplementary budget adds 31,684 thousand yen to the Long-Term Care Insurance Special Account, bringing the total to 29,005,144 thousand yen.",
    content: `## Total and size of the budget

This is Long-Term Care Insurance Special Account supplementary budget No. 3 for fiscal 2026 (Reiwa 8).

It adds 31,684 thousand yen to both revenue and expenditure, bringing the revised total of each to 29,005,144 thousand yen.

## What the money is for

It provides for personnel costs arising from adjustments to actual staffing and current pay (現員現給) and from pay revisions and related changes, and for personnel costs arising from revised remuneration and related changes for fiscal-year appointed staff (会計年度任用職員).

- General administration expenditure: 31,282 thousand yen.

- Community support program expenditure: 402 thousand yen.

## Where the money comes from

- Transfers from the General Account (other transfers): 31,684 thousand yen.

${outcomeInParagraphs([], true)}

${unknowns([NO_STAFF_IMPACT, NO_VOTE_DATE], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(103),
    source_hash:
      "v1:ddb031c04afb1d2e4c4285eb2b029e734c2b1cc7eac4f3963c53de8a55b5f945",
    title:
      "Bill No. 103: Latter-Stage Elderly Medical Care Special Account supplementary budget (No. 2)",
    summary:
      "This proposed supplementary budget adds 1,945 thousand yen to the Latter-Stage Elderly Medical Care (後期高齢者医療) Special Account, bringing the total to 9,964,457 thousand yen.",
    content: `## Total and size of the budget

This is Latter-Stage Elderly Medical Care (後期高齢者医療) Special Account supplementary budget No. 2 for fiscal 2026 (Reiwa 8).

It adds 1,945 thousand yen to both revenue and expenditure, bringing the revised total of each to 9,964,457 thousand yen.

## What the money is for

It provides for personnel costs arising from adjustments to actual staffing and current pay (現員現給) and from pay revisions and related changes, and for personnel costs arising from revised remuneration for fiscal-year appointed staff (会計年度任用職員).

- General administration expenditure: 1,945 thousand yen.

## Where the money comes from

- Transfers from the General Account (transfers for administrative costs): 1,945 thousand yen.

${outcomeInParagraphs([], true)}

${unknowns([NO_STAFF_IMPACT, NO_VOTE_DATE], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(104),
    source_hash:
      "v1:54f61520269b848c27662b3b87c477ffbbf81e4006762bfb7246783185224970",
    title:
      "Revising the remuneration and end-of-term allowance of city council members",
    summary:
      "This ordinance bill revises the remuneration and end-of-term allowance (期末手当) of city council members.",
    content: `## What this is about

This ordinance bill revises the remuneration and end-of-term allowance of city council members.

> "Because it is necessary to revise the amount of remuneration and the payment rate of the end-of-term allowance for members of the Shinjuku City Council" (our translation)

## What changes (main changes)

The monthly amount for the Chair changes from ¥1,012,000 to ¥1,050,000.

The amount for the Vice Chair changes from ¥864,000 to ¥896,000.

The amount for committee chairs changes from ¥711,000 to ¥737,000.

The amount for committee vice chairs changes from ¥679,000 to ¥704,000.

The amount for members changes from ¥661,000 to ¥686,000.

${END_OF_TERM_MONTHS}

## When it starts

${MONTHLY_AMOUNTS_START}

${FISCAL_2026_ALLOWANCE}

${LATER_ALLOWANCE}

${outcomeInParagraphs([JCP, ISHIN, INOCHI], true)}

${unknowns([NO_PROMULGATION_DATE, NO_TAKE_HOME], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(105),
    source_hash:
      "v1:eb1e8994fbb68056b9ccc10204fc70fccaebc4587b0d1cb39eace112c5b904d7",
    title:
      "Revising the salaries and end-of-term allowance of the Mayor and Deputy Mayors",
    summary:
      "This ordinance bill revises the monthly salaries and end-of-term allowance (期末手当) of the Mayor and Deputy Mayors.",
    content: `## What this is about

This ordinance bill revises the monthly salaries and end-of-term allowance of the Mayor and Deputy Mayors.

> "Because it is necessary to revise the salary amounts and the payment rate of the end-of-term allowance for the Mayor and Deputy Mayors" (our translation)

## What changes (main changes)

The Mayor's monthly amount changes from ¥1,252,000 to ¥1,299,000.

A Deputy Mayor's monthly amount changes from ¥1,004,000 to ¥1,041,000.

${END_OF_TERM_MONTHS}

## When it starts

${MONTHLY_AMOUNTS_START}

${FISCAL_2026_ALLOWANCE}

${LATER_ALLOWANCE}

${outcomeInParagraphs([JCP, ISHIN, INOCHI], true)}

${unknowns([NO_PROMULGATION_DATE, NO_TAKE_HOME], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(106),
    source_hash:
      "v1:f30bc71ffe0b04314cd6528556c25f49fae653fd55d0faaa4e123a25e6d0b9c2",
    title: "Revising the salaries and remuneration of audit commissioners",
    summary:
      "This ordinance bill revises the monthly salaries and remuneration of audit commissioners.",
    content: `## What this is about

This ordinance bill revises the monthly salaries and remuneration of audit commissioners.

> "Because it is necessary to revise the amounts of the salaries and remuneration of Shinjuku City audit commissioners" (our translation)

## What changes (main changes)

For full-time commissioners, the amount for the representative audit commissioner changes from ¥770,000 to ¥799,000, and for other audit commissioners from ¥748,000 to ¥776,000.

For part-time commissioners, the amount for the representative audit commissioner changes from ¥352,000 to ¥365,000, and for other audit commissioners from ¥330,000 to ¥342,000.

The amount for audit commissioners chosen from among council members changes from ¥202,000 to ¥210,000.

In the column for full-time commissioners, the overview notes that the number of months paid for the end-of-term allowance (期末手当) increases by 0.1 because it follows the rules for the Mayor and Deputy Mayors.

## When it starts

${MONTHLY_AMOUNTS_START}

${outcomeInParagraphs([], true)}

${unknowns(
  [
    "The materials do not say whether part-time audit commissioners and those chosen from among council members also receive the increase in the end-of-term allowance.",
    "The materials do not say when the increase in the end-of-term allowance applies.",
    NO_VOTE_DATE,
    NO_TAKE_HOME,
  ],
  true
)}`,
  },
  {
    ...draft,
    bill_slug: gian(107),
    source_hash:
      "v1:1f028c31e6a94210d93c1134f206d0bbf0768881ca3c9b3300ccee9eb53d7d57",
    title:
      "Revising the daily remuneration of election administration commission members and others",
    summary:
      "This ordinance bill revises the daily remuneration of members of the election administration commission and others.",
    content: `## What this is about

This ordinance bill revises the daily remuneration of members of the election administration commission and others.

> "Because it is necessary to revise the amount of remuneration for members of the Shinjuku City election administration commission and others" (our translation)

## What changes (main changes)

The daily amount for the chair changes from ¥37,000 to ¥38,000.

The daily amount for members and substitute members changes from ¥32,000 to ¥33,000.

## When it starts

The revised daily remuneration takes effect on January 1, 2027 (Reiwa 9).

${outcomeInParagraphs([], true)}

${unknowns([NO_VOTE_DATE, NO_TAKE_HOME], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(108),
    source_hash:
      "v1:97a4dafa4fabc33bf35604d651fce2c0bffbf9d6fb5040103200b336c86a0b58",
    title:
      "Revising the salary and end-of-term allowance of the Superintendent of Education",
    summary:
      "This ordinance bill revises the monthly salary and end-of-term allowance (期末手当) of the Superintendent of Education.",
    content: `## What this is about

This ordinance bill revises the monthly salary and end-of-term allowance of the Superintendent of Education.

> "Because it is necessary to revise the salary amount and the payment rate of the end-of-term allowance for the Superintendent of Education of the Shinjuku City Board of Education" (our translation)

## What changes (main changes)

The monthly salary changes from ¥921,000 to ¥955,000.

${END_OF_TERM_MONTHS}

## When it starts

${MONTHLY_AMOUNTS_START}

${FISCAL_2026_ALLOWANCE}

${LATER_ALLOWANCE}

${outcomeInParagraphs([], true)}

${unknowns([NO_PROMULGATION_DATE, NO_TAKE_HOME], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(109),
    source_hash:
      "v1:4046e7928bfb761ff2d723aa356912098ad6d3db856366d15d0ea73d552a6d54",
    title: "Revising the monthly remuneration of Board of Education members",
    summary:
      "This ordinance bill revises the monthly remuneration of members of the Board of Education.",
    content: `## What this is about

This ordinance bill revises the monthly remuneration of members of the Board of Education.

> "Because it is necessary to revise the amount of remuneration for members of the Shinjuku City Board of Education" (our translation)

## What changes (main changes)

The monthly amount for the Board member who acts on behalf of the Superintendent of Education (教育長職務代理者) changes from ¥281,000 to ¥291,000.

The monthly amount for members changes from ¥265,000 to ¥275,000.

## When it starts

${MONTHLY_AMOUNTS_START}

${outcomeInParagraphs([], true)}

${unknowns([NO_VOTE_DATE, NO_TAKE_HOME], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(110),
    source_hash:
      "v1:6a63355afcb9e55e524608df0096cddd9576f0d969213d5c4ede06aafed8c12a",
    title:
      "Revising staff pay and excluding shumu kyoyu teachers from the ordinance",
    summary:
      "This ordinance bill revises staff pay and adds shumu kyoyu teachers (主務教諭) to those excluded from this pay ordinance.",
    content: `## What this is about

This ordinance bill revises staff pay and adds shumu kyoyu teachers (主務教諭) to those excluded from this pay ordinance.

> "Because it is necessary to revise staff pay following the recommendation of the Special Wards Personnel Commission, and to exclude from this ordinance the shumu kyoyu teachers to be newly introduced at city kindergartens and other facilities" (our translation)

## What changes (main changes)

To close the public–private pay gap (公民較差) of ¥15,126 (3.72%), monthly salaries are raised for all grades and pay steps.

The starting salary adjustment allowance for physicians and dentists is revised.

The salary table for physicians and dentists is revised, taking into account balance with the Tokyo Metropolitan Government's salary table.

Shumu kyoyu teachers are added to those excluded from this ordinance.

The number of months paid per year for the end-of-term and diligence allowances (期末・勤勉手当) changes from 4.9 to 5.0.

For reappointed staff, it changes from 2.6 to 2.65 months per year.

The amount for each grade and pay step is in the salary tables in the full-text PDF of Bill No. 110.

The amounts for each grade and pay step are not reproduced here.

## When it starts

The revisions in Article 1 to the salary tables and the starting salary adjustment allowance take effect on the date of promulgation and apply from April 1, 2026 (Reiwa 8).

${FISCAL_2026_ALLOWANCE}

${LATER_ALLOWANCE}

The revised salary table for physicians and dentists and the exclusion of shumu kyoyu teachers start on April 1, 2027 (Reiwa 9).

${outcomeInParagraphs([], true)}

${unknowns([NO_PROMULGATION_DATE, NO_TAKE_HOME], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(111),
    source_hash:
      "v1:6bb8a2d921089e564e30d8916a8c4c91f24e041066a7aa7d7f8324dd8734df77",
    title: "Revising the pay of specified fixed-term staff",
    summary:
      "This ordinance bill revises the salary table and the end-of-term and diligence allowances (期末・勤勉手当) of specified fixed-term staff (特定任期付職員).",
    content: `## What this is about

This ordinance bill revises the salary table and the end-of-term and diligence allowances of specified fixed-term staff (特定任期付職員).

> "Because it is necessary to revise the pay of specified fixed-term staff following the recommendation of the Special Wards Personnel Commission" (our translation)

## What changes (main changes)

To close the public–private pay gap (公民較差) of ¥15,126 (3.72%), monthly salaries are raised.

The number of months paid per year for the end-of-term and diligence allowances (期末・勤勉手当) changes from 3.90 to 3.95.

The number of months paid per year for fiscal 2026 (Reiwa 8) is 3.95.

The number of months paid per year for fiscal 2027 (Reiwa 9) and later is also 3.95.

## When it starts

The revised salary table takes effect on the date of promulgation and applies from April 1, 2026 (Reiwa 8).

${FISCAL_2026_ALLOWANCE}

${LATER_ALLOWANCE}

${outcomeInParagraphs([], true)}

${unknowns([NO_PROMULGATION_DATE, NO_TAKE_HOME], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(112),
    source_hash:
      "v1:7c4fafbdf70ba216ccf1f367f4f5db09408100bd9153983db4d713aac9c47567",
    title:
      "Revising the end-of-term and diligence allowances of fiscal-year appointed staff",
    summary:
      "This ordinance bill revises the end-of-term allowance (期末手当) and diligence allowance (勤勉手当) of fiscal-year appointed staff (会計年度任用職員).",
    content: `## What this is about

This ordinance bill revises the end-of-term allowance and diligence allowance of fiscal-year appointed staff (会計年度任用職員).

> "Because it is necessary to revise the payment rates of the end-of-term allowance and diligence allowance for fiscal-year appointed staff in line with the pay revision for staff and others" (our translation)

## What changes (main changes)

The number of months paid per year for the end-of-term and diligence allowances (期末・勤勉手当) changes from 4.9 to 5.0.

The number of months paid per year for fiscal 2026 (Reiwa 8) is 5.0.

The number of months paid per year for fiscal 2027 (Reiwa 9) and later is also 5.0.

For December of fiscal 2026 (Reiwa 8), the end-of-term allowance is 1.3125 months and the diligence allowance is 1.2375 months.

For June and December of fiscal 2027 (Reiwa 9) and later, the end-of-term allowance is 1.2875 months and the diligence allowance is 1.2125 months in each of those months.

## When it starts

${FISCAL_2026_ALLOWANCE}

${LATER_ALLOWANCE}

${outcomeInParagraphs([], true)}

${unknowns([NO_PROMULGATION_DATE, NO_TAKE_HOME], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(113),
    source_hash:
      "v1:b3634b496968fa236be9c0b5668b1b7595f5ad6baa6e3514961344ea6fa96e95",
    title:
      "Excluding shumu kyoyu teachers from the ordinance on staff working conditions",
    summary:
      "This ordinance bill excludes shumu kyoyu teachers (主務教諭) from the ordinance on staff working hours, days off, leave and related matters.",
    content: `## What this is about

This ordinance bill excludes shumu kyoyu teachers (主務教諭) from the ordinance on staff working hours, days off, leave and related matters.

> "Because it is necessary to exclude from this ordinance the shumu kyoyu teachers to be newly introduced at city kindergartens and other facilities" (our translation)

## What changes (main changes)

With the introduction of shumu kyoyu teachers, they are added to those excluded from this ordinance.

## When it starts

The effective date is April 1, 2027 (Reiwa 9).

${outcomeInParagraphs([], false)}

${unknowns([NO_VOTE_DATE, NO_DUTIES_DIVISION])}`,
  },
  {
    ...draft,
    bill_slug: gian(114),
    source_hash:
      "v1:0cd395a1da3542c6f03c30b6e6ee895e8c2e4d1c167d3a796be32485049b8148",
    title:
      "Revising the pay of kindergarten teaching staff and covering shumu kyoyu teachers",
    summary:
      "This ordinance bill revises the pay of kindergarten teaching staff and adds shumu kyoyu teachers (主務教諭) to those covered by the ordinance.",
    content: `## What this is about

This ordinance bill revises the pay of kindergarten teaching staff and adds shumu kyoyu teachers (主務教諭) to those covered by the ordinance.

> "Because it is necessary to revise the pay of kindergarten teaching staff following the recommendation of the Special Wards Personnel Commission, and to add to those covered by this ordinance the shumu kyoyu teachers to be newly introduced at city kindergartens and other facilities" (our translation)

## What changes (main changes)

To close the public–private pay gap (公民較差) of ¥15,126 (3.72%), monthly salaries are raised for all grades and pay steps.

Shumu kyoyu teachers are added to those covered by this ordinance.

In the grade 2 entry of Appended Table 2, "shunin kyoyu teacher" (主任教諭) is changed to "shumu kyoyu teacher" (主務教諭).

The number of months paid per year for the end-of-term and diligence allowances (期末・勤勉手当) changes from 4.9 to 5.0.

For reappointed staff, it changes from 2.6 to 2.65 months per year.

The amount for each grade and pay step is in the salary tables in the full-text PDF of Bill No. 114.

The amounts for each grade and pay step are not reproduced here.

## When it starts

The revised salary table takes effect on the date of promulgation and applies from April 1, 2026 (Reiwa 8).

${FISCAL_2026_ALLOWANCE}

${LATER_ALLOWANCE}

The amendment adding shumu kyoyu teachers to those covered starts on April 1, 2027 (Reiwa 9).

${outcomeInParagraphs([], true)}

${unknowns([NO_PROMULGATION_DATE, NO_TAKE_HOME], true)}`,
  },
  {
    ...draft,
    bill_slug: gian(115),
    source_hash:
      "v1:74a8dea0dfe9f8130fb9e93b9b17a514be70d72f2504a6a4aed8febe4adf64b1",
    title:
      "Covering shumu kyoyu teachers under the special measures on kindergarten pay",
    summary:
      "This ordinance bill adds shumu kyoyu teachers (主務教諭) to those covered by the special measures on pay and related matters for kindergarten teaching staff.",
    content: `## What this is about

This ordinance bill adds shumu kyoyu teachers (主務教諭) to those covered by the special measures on pay and related matters for kindergarten teaching staff.

> "Because it is necessary to add to those covered by this ordinance the shumu kyoyu teachers to be newly introduced at city kindergartens and other facilities" (our translation)

## What changes (main changes)

Shumu kyoyu teachers are added to those covered by this ordinance.

In Article 3, paragraph 1, "whose job grade is grade 1 or grade 2" (our translation; the same applies to the quotations below) is changed to "shumu kyoyu teachers, teachers or yogo teachers" (yogo teachers, 養護教諭, are school health teachers).

## When it starts

The effective date is April 1, 2027 (Reiwa 9).

${outcomeInParagraphs([], false)}

${unknowns([NO_VOTE_DATE, NO_DUTIES_DIVISION])}`,
  },
  {
    ...draft,
    bill_slug: gian(116),
    source_hash:
      "v1:e2c7fa7308a55ff68073a2d943b0dd7dc856c238a1256178b5d4d7fb2aad4081",
    title:
      "Covering shumu kyoyu teachers under the ordinance on kindergarten working conditions and revising a heading",
    summary:
      "This ordinance bill adds shumu kyoyu teachers (主務教諭) to those covered by the ordinance on working conditions for kindergarten teaching staff and updates the heading of Article 20.",
    content: `## What this is about

This ordinance bill adds shumu kyoyu teachers (主務教諭) to those covered by the ordinance on working conditions for kindergarten teaching staff and updates the heading of Article 20.

> "Because it is necessary to add to those covered by this ordinance the shumu kyoyu teachers to be newly introduced at city kindergartens and other facilities, and also to update provisions in line with the amendment of the Act on Special Measures concerning Salaries and Other Conditions for Education Personnel of Public Compulsory Education Schools, etc. (Act No. 77 of 1971 (Showa 46)) through the entry into force of the Act Partially Amending that Act and Other Acts (Act No. 68 of 2025 (Reiwa 7))" (our translation)

## What changes (main changes)

Shumu kyoyu teachers are added to those covered by this ordinance.

The heading of Article 20 is changed to "Workload management and measures to protect health" (our translation).

Provisions are updated in line with the amendment of the Act on Special Measures concerning Salaries and Other Conditions for Education Personnel of Public Compulsory Education Schools, etc. through the entry into force of the Act Partially Amending that Act and Other Acts (Act No. 68 of 2025 (Reiwa 7)).

## When it starts

The effective date is April 1, 2027 (Reiwa 9).

${outcomeInParagraphs([], false)}

${unknowns([NO_VOTE_DATE, NO_DUTIES_DIVISION])}`,
  },
];
