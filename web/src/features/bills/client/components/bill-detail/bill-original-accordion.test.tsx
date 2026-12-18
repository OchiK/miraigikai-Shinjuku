// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { BillOriginalAccordion } from "./bill-original-accordion";

afterEach(cleanup);

const explanation = (
  <>
    <h2>どういう仕組みの話か</h2>
    <p>公式資料をもとにした解説の本文です。</p>
  </>
);

describe("議案解説のアコーディオン", () => {
  it("SSRで閉じた関連付け済みパネル内に見出しと本文を含める", () => {
    const html = renderToString(
      <BillOriginalAccordion>{explanation}</BillOriginalAccordion>
    );
    const document = new DOMParser().parseFromString(html, "text/html");
    const trigger = document.querySelector('[aria-expanded="false"]');
    const panel = document.getElementById(
      trigger?.getAttribute("aria-controls") ?? ""
    );
    expect(panel?.hidden).toBe(true);
    expect(panel?.dataset.state).toBe("closed");
    expect(panel?.querySelector("h2")?.textContent).toBe(
      "どういう仕組みの話か"
    );
    expect(panel?.querySelector("p")?.textContent).toBe(
      "公式資料をもとにした解説の本文です。"
    );
  });

  it("閉じても本文を保持しクリック・Enter・Spaceで開閉する", async () => {
    const user = userEvent.setup();
    render(<BillOriginalAccordion>{explanation}</BillOriginalAccordion>);
    const trigger = screen.getByRole("button");
    const heading = screen.getByText("どういう仕組みの話か");
    expect(heading).toBeInTheDocument();
    expect(heading).not.toBeVisible();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    const panel = document.getElementById(
      trigger.getAttribute("aria-controls") ?? ""
    );
    expect(panel).toHaveAttribute("hidden");
    expect(panel).toHaveAttribute("data-state", "closed");
    await user.click(trigger);
    expect(heading).toBeVisible();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Enter}");
    expect(heading).not.toBeVisible();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.keyboard(" ");
    expect(heading).toBeVisible();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger);
    expect(heading).not.toBeVisible();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
