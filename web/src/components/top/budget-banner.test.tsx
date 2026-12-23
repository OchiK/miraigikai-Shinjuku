// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";
import { BudgetBanner } from "./budget-banner";

describe("BudgetBanner", () => {
  it.each(["ja", "en"] as const)("%s 表示で予算ページへ送る", (locale) => {
    const { budget } = getUiMessages(locale).home;
    render(<BudgetBanner locale={locale} />);

    expect(screen.getByRole("region", { name: budget.title })).toHaveAttribute(
      "lang",
      locale
    );
    expect(
      screen.getByRole("link", { name: budget.buttonLabel })
    ).toHaveAttribute("href", "/budget");
  });
});
