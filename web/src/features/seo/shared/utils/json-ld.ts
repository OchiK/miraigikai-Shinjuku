import { siteConfig } from "@/config/site.config";
import type { BillWithContent } from "@/features/bills/shared/types";
import { buildBillSourceLinks } from "@/features/bills/shared/utils/build-bill-source-links";
import type { Councilor } from "@/features/councilors/shared/types";
import type { BillLocalization } from "@/features/i18n/shared/types";
import { routes } from "@/lib/routes";
import { getSessionBillsPath } from "./session-bills-path";

/** Escape HTML delimiters even when the data contains a closing script tag. */
export function serializeJsonLd(value: object): string {
  const escapes: Record<string, string> = {
    "<": "\\u003c",
    ">": "\\u003e",
    "&": "\\u0026",
    "\u2028": "\\u2028",
    "\u2029": "\\u2029",
  };
  return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (c) => escapes[c]);
}

function operator(baseUrl: string) {
  return {
    "@type": "Person",
    "@id": `${baseUrl}/#operator`,
    name: siteConfig.operator.name,
    url: siteConfig.operator.contactUrl,
  };
}

function breadcrumbs(
  baseUrl: string,
  entries: { name: string; path: string }[]
) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: `${baseUrl}${entry.path}`,
    })),
  };
}

const homeCrumb = { name: siteConfig.siteName, path: routes.home() };

export function buildHomeJsonLd(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        name: siteConfig.siteName,
        alternateName: siteConfig.english.siteName,
        description: siteConfig.siteDescription,
        url: baseUrl,
        inLanguage: "ja",
        publisher: { "@id": `${baseUrl}/#operator` },
      },
      operator(baseUrl),
    ],
  };
}

export function buildBillJsonLd(
  baseUrl: string,
  bill: Pick<
    BillWithContent,
    | "id"
    | "name"
    | "published_at"
    | "updated_at"
    | "pdf_url"
    | "overview_pdf_url"
    | "source_page_url"
    | "decision_source_url"
    | "council_session"
  > & {
    bill_content?: Pick<
      NonNullable<BillWithContent["bill_content"]>,
      "title" | "summary"
    >;
  },
  localization: BillLocalization | null
) {
  const sourceUrls = buildBillSourceLinks(bill).map((link) => link.url);
  const session = bill.council_session;
  const sessionPath = getSessionBillsPath(session);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: bill.name,
        ...(bill.bill_content?.title && {
          alternativeHeadline: bill.bill_content.title,
        }),
        ...(bill.bill_content?.summary && {
          description: bill.bill_content.summary,
        }),
        url: `${baseUrl}${routes.billDetail(bill.id)}`,
        ...(bill.published_at && { datePublished: bill.published_at }),
        dateModified: bill.updated_at,
        inLanguage:
          localization?.kind === "translated"
            ? localization.requestedLocale
            : "ja",
        publisher: operator(baseUrl),
        isPartOf: { "@id": `${baseUrl}/#website` },
        ...(sourceUrls.length > 0 && { isBasedOn: sourceUrls }),
        ...(session && { about: { "@type": "Thing", name: session.name } }),
      },
      breadcrumbs(baseUrl, [
        homeCrumb,
        ...(session && sessionPath
          ? [{ name: session.name, path: sessionPath }]
          : []),
        { name: bill.name, path: routes.billDetail(bill.id) },
      ]),
    ],
  };
}

/** Public councilor pages load active members only. */
export function buildCouncilorJsonLd(
  baseUrl: string,
  councilor: Pick<
    Councilor,
    "id" | "name" | "nameKana" | "officialUrl" | "xUrl" | "websiteUrl"
  >
) {
  const sameAs = [
    councilor.officialUrl,
    councilor.xUrl,
    councilor.websiteUrl,
  ].filter((url): url is string => Boolean(url?.trim()));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: councilor.name,
        ...(councilor.nameKana.trim() && { alternateName: councilor.nameKana }),
        url: `${baseUrl}${routes.councilorDetail(councilor.id)}`,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${baseUrl}${routes.councilorDetail(councilor.id)}`,
          isPartOf: { "@id": `${baseUrl}/#website` },
        },
        ...(sameAs.length > 0 && { sameAs }),
        jobTitle: `${siteConfig.councilName}議員`,
        memberOf: {
          "@type": "Organization",
          name: siteConfig.councilName,
          url: siteConfig.councilBaseUrl,
        },
      },
      breadcrumbs(baseUrl, [
        homeCrumb,
        { name: "議員一覧", path: routes.councilors() },
        { name: councilor.name, path: routes.councilorDetail(councilor.id) },
      ]),
    ],
  };
}
