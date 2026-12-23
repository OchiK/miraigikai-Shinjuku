// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { siteConfig } from "@/config/site.config";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";
import { Footer } from "./footer";

// usePathname は App Router のコンテキスト外（jsdom）では値を返さない
vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

describe("Footer", () => {
  beforeEach(() => {
    vi.mocked(usePathname).mockReturnValue("/");
  });

  it("省略時は日本語で出す", () => {
    render(<Footer />);

    expect(screen.getByRole("link", { name: "利用規約" })).toHaveAttribute(
      "href",
      "/terms"
    );
    expect(
      screen.getByText(
        "これは政党チームみらいが運営しているものではありません。"
      )
    ).toBeInTheDocument();
  });

  it("英語表示ではリンク・免責・著作権表示を英語で出す", () => {
    render(<Footer locale="en" />);

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "/"
    );
    expect(screen.getByRole("link", { name: "Terms of Use" })).toHaveAttribute(
      "href",
      "/terms"
    );
    expect(
      screen.getByRole("link", { name: "Privacy Policy" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "FAQ" })).toBeInTheDocument();
    expect(
      screen.getByText(
        "This site is not run by the political party Team Mirai."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Operator: Shinjuku Resident A/)
    ).toBeInTheDocument();
    expect(screen.queryByText(/非公式サービス/)).not.toBeInTheDocument();
  });

  it("規約などのリンクも44pxのタップ領域を保つ", () => {
    render(<Footer />);

    for (const name of ["利用規約", "プライバシーポリシー"]) {
      expect(screen.getByRole("link", { name })).toHaveClass("min-h-11");
    }
  });

  it("インタビューページでは出さない", () => {
    vi.mocked(usePathname).mockReturnValue("/bills/abc/interview/chat");
    const { container } = render(<Footer locale="en" />);
    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    "ja",
    "en",
  ] as const)("%s 表示で全国のみらい議会マップのリンクを新しいタブで安全に開く", (locale) => {
    const { footer } = getUiMessages(locale);
    render(<Footer locale={locale} />);

    const link = screen.getByRole("link", { name: footer.miraiMapAriaLabel });
    expect(link).toHaveTextContent(footer.miraiMap);
    expect(link).toHaveAttribute(
      "href",
      siteConfig.externalLinks.miraiGikaiMap
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveClass("min-h-11");
  });

  it.each([
    "ja",
    "en",
  ] as const)("%s 表示で読み上げ名が表示ラベルを含む", (locale) => {
    const { footer } = getUiMessages(locale);

    expect(footer.miraiMapAriaLabel).toContain(footer.miraiMap);
  });

  it("URL が空文字列なら全国のみらい議会マップのリンクを出さない", () => {
    const { footer } = getUiMessages("ja");
    render(<Footer locale="ja" miraiMapHref="" />);

    expect(
      screen.queryByRole("link", { name: footer.miraiMapAriaLabel })
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: footer.top })).toHaveAttribute(
      "href",
      "/"
    );
  });
});
