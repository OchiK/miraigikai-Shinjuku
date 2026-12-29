// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { RUBYFUL_SELECTOR } from "@/lib/rubyful/should-enable-rubyful";
import { MyTaxSimulator } from "./my-tax-simulator";

function renderSimulator(locale: "ja" | "en" = "ja") {
  const { container } = render(
    <main>
      <MyTaxSimulator locale={locale} />
    </main>
  );
  return { container, user: userEvent.setup() };
}

afterEach(cleanup);

describe("MyTaxSimulator", () => {
  it("starts empty, then marks examples and shows an annual breakdown", async () => {
    const { user, container } = renderSimulator();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(
      screen.queryByRole("region", { name: "試算結果" })
    ).not.toBeInTheDocument();
    const example = screen.getByRole("button", { name: "10万円" });
    expect(example).toHaveAttribute("type", "button");
    expect(example).toHaveAttribute("aria-pressed", "false");
    await user.click(example);
    expect(example).toHaveFocus();
    expect(example).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("100,000円");
    expect(screen.getByRole("status")).toHaveTextContent("1日あたり約274円");
    const services = screen.getByRole("region", { name: "区の事業・サービス" });
    const names = (region: HTMLElement) =>
      within(region)
        .getAllByRole("term")
        .map((term) => term.textContent);
    expect(names(services)).toEqual([
      "子ども家庭費",
      "福祉費",
      "教育費",
      "総務費",
      "健康費",
      "環境清掃費",
      "地域振興費",
      "土木費",
      "文化観光産業費",
      "議会費",
    ]);
    const reserves = screen.getByRole("region", {
      name: "借金の返済・貯金・予備のお金",
    });
    expect(names(reserves)).toEqual(["諸支出金", "公債費", "予備費"]);
    expect(reserves).toHaveTextContent("1,634円");
    expect(reserves).toHaveTextContent("244円");
    expect(container.querySelectorAll("[data-tax-share]")).toHaveLength(13);
  });

  it("submits with Enter, clears stale results on error, and recovers on zero or a new amount", async () => {
    const { user } = renderSimulator();
    const input = screen.getByRole("textbox", { name: /特別区民税の年額/ });
    await user.type(input, "１００，０００{Enter}");
    expect(input).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("100,000円");
    expect(screen.getByText("入力した金額で試算")).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "-1{Enter}");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(/1円単位/);
    expect(input).toHaveValue("-1");
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(
      screen.queryByRole("region", { name: "試算結果" })
    ).not.toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "0{Enter}");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(screen.getByRole("status")).toHaveTextContent(
      "特別区民税がかからない場合もあります"
    );
    expect(
      screen.queryByRole("region", { name: "試算結果" })
    ).not.toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "182{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("1日あたり1円未満");
    await user.clear(input);
    await user.type(input, "183{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("1日あたり約1円");
    expect(
      screen.getByRole("region", { name: "試算結果" })
    ).toBeInTheDocument();
  });

  it("replaces the alert node and message when a submission has a new error reason", async () => {
    const { user } = renderSimulator();
    await user.click(screen.getByRole("button", { name: "試算する" }));
    const emptyAlert = screen.getByRole("alert");
    expect(emptyAlert).toHaveTextContent("特別区民税の年額を入れてください。");
    const input = screen.getByRole("textbox");
    await user.type(input, "100000000{Enter}");
    const limitAlert = screen.getByRole("alert");
    expect(limitAlert).not.toBe(emptyAlert);
    expect(emptyAlert).not.toBeInTheDocument();
    expect(limitAlert).toHaveTextContent(
      "99,999,999円以下の金額を入れてください。"
    );
    expect(input).toHaveAccessibleDescription(/99,999,999円以下/);
  });

  it("shows the official Japanese names alongside English names and notes", async () => {
    const { user } = renderSimulator("en");
    await user.click(screen.getByRole("button", { name: "¥100,000" }));
    expect(screen.getByText("子ども家庭費")).toHaveAttribute("lang", "ja");
    expect(
      screen.getByRole("region", { name: "City programs and services" })
    ).toHaveTextContent("Children and families (子ども家庭費)");
    expect(screen.getByRole("status")).toHaveTextContent("About ¥274 per day");
    expect(
      screen.getAllByText("Description sources (printed pages)")
    ).toHaveLength(12);
    expect(
      screen.getByText("Budget figures (printed pages)")
    ).toBeInTheDocument();
    const definition = screen.getByRole("link", {
      name: /^Definition of contingency funds \(Local Autonomy Act, Article 217\)/,
    });
    expect(definition).toHaveAttribute(
      "href",
      "https://laws.e-gov.go.jp/law/322AC0000000067#Mp-At_217"
    );
    expect(
      screen.getByRole("link", { name: /^Budget book, page 338/ })
    ).toHaveAttribute(
      "href",
      "https://www.city.shinjuku.lg.jp/content/000448147.pdf#page=95"
    );
    expect(
      screen.getByRole("link", { name: /^Budget book, page 339/ })
    ).toHaveAttribute(
      "href",
      "https://www.city.shinjuku.lg.jp/content/000448147.pdf#page=96"
    );
  });

  it("keeps descriptions mounted across invalid and zero states without leaving old figures", async () => {
    const { user, container } = renderSimulator();
    const description = container.querySelector("[data-tax-description]");
    expect(description).not.toBeVisible();
    expect(container.querySelector("[data-tax-share]")).toBeNull();

    await user.click(screen.getByRole("button", { name: "10万円" }));
    expect(description).toBeVisible();
    expect(
      screen
        .getByRole("link", { name: /^予備費の定義/ })
        .matches(RUBYFUL_SELECTOR)
    ).toBe(false);
    expect(
      screen.getByRole("link", { name: /^予算説明書 159ページ/ })
    ).toHaveAttribute(
      "href",
      "https://www.city.shinjuku.lg.jp/content/000448146.pdf#page=2"
    );

    const input = screen.getByRole("textbox");
    await user.type(input, "-1{Enter}");
    expect(description).not.toBeVisible();
    expect(container).not.toHaveTextContent("19,193円");
    expect(container.querySelector("[data-tax-share]")).toBeNull();

    await user.clear(input);
    await user.type(input, "0{Enter}");
    expect(description).not.toBeVisible();
    expect(container.querySelector("[data-tax-share]")).toBeNull();

    await user.clear(input);
    await user.type(input, "123457{Enter}");
    expect(container.querySelector("[data-tax-description]")).toBe(description);
    expect(description).toBeVisible();
    expect(container).not.toHaveTextContent("19,193円");
  });

  it.each([
    ["ja", "10万円", "（新しいタブで開きます）"],
    ["en", "¥100,000", "(opens in a new tab)"],
  ] as const)("opens every outside link in a new tab so the result is not lost (%s)", async (locale, example, note) => {
    const { user, container } = renderSimulator(locale);
    await user.click(screen.getByRole("button", { name: example }));
    const links =
      container.querySelectorAll<HTMLAnchorElement>('a[href^="http"]');
    expect(links.length).toBeGreaterThan(13);
    for (const link of links) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link.getAttribute("aria-label") ?? link.textContent).toContain(
        note
      );
    }
  });

  it("keeps all computed amounts outside the Rubyful selector and the form payload", async () => {
    const { user, container } = renderSimulator();
    const input = screen.getByRole("textbox");
    const form = input.closest("form");
    if (!form) throw new Error("Missing simulator form");
    const local = { ...window.localStorage };
    const session = { ...window.sessionStorage };
    await user.type(input, "123457{Enter}");

    expect(input).not.toHaveAttribute("name");
    expect([...new FormData(form)]).toEqual([]);
    expect(window.location.search).toBe("");
    expect({ ...window.localStorage }).toEqual(local);
    expect({ ...window.sessionStorage }).toEqual(session);

    const result = screen.getByRole("region", { name: "試算結果" });
    const live = screen.getByRole("status");
    const shares = Array.from(result.querySelectorAll("[data-tax-share]"));
    const amounts = new Set(
      [result.textContent ?? "", live.textContent ?? ""]
        .join(" ")
        .match(/[0-9][0-9,]*円/g) ?? []
    );
    expect(amounts).toContain("123,457円");
    expect(shares).toHaveLength(13);
    for (const node of container.querySelectorAll(RUBYFUL_SELECTOR)) {
      for (const amount of amounts) {
        expect(node.textContent).not.toContain(amount);
      }
    }
    const walker = document.createTreeWalker(result, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      if (/[0-9][0-9,]*(?:円|%)/.test(node.textContent ?? "")) {
        expect(node.parentElement?.closest(".no-rubyful")).not.toBeNull();
      }
      node = walker.nextNode();
    }
    expect(live.closest(".no-rubyful")).toBe(live);
    const descriptions = Array.from(
      result.querySelectorAll("[data-tax-description]")
    );
    const names = Array.from(
      result.querySelectorAll("[data-tax-category] > span")
    );
    expect(descriptions).toHaveLength(13);
    expect(names).toHaveLength(13);
    for (const element of [...descriptions, ...names]) {
      expect(element.matches(RUBYFUL_SELECTOR)).toBe(true);
    }
  });
});
