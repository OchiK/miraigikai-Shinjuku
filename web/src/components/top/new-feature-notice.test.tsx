// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";
import { NewFeatureNotice } from "./new-feature-notice";

describe("NewFeatureNotice", () => {
  it.each(["ja", "en"] as const)("%s 表示で新機能のページへ送る", (locale) => {
    const { newFeature } = getUiMessages(locale).home;
    render(<NewFeatureNotice locale={locale} />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/budget");
    expect(link).toHaveAttribute("lang", locale);
    expect(link).toHaveTextContent(newFeature.badge);
    expect(link).toHaveTextContent(newFeature.text);
  });
});
