"use client";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { usePathname } from "next/navigation";
import { DifficultySelector } from "@/features/bill-difficulty/client/components/difficulty-selector";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import type { CouncilSession } from "@/features/council-sessions/shared/types";
import { pickHeaderSession } from "@/features/council-sessions/shared/utils/pick-header-session";
import { LanguageToggle } from "@/features/i18n/client/components/language-toggle";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";
import { InterviewHeaderActions } from "@/features/interview-session/client/components/interview-header-actions";
import { isInterviewPage, isMainPage } from "@/lib/page-layout-utils";
import { routes } from "@/lib/routes";
import { RubyToggle } from "@/lib/rubyful";
import { canToggleRuby } from "@/lib/rubyful/should-enable-rubyful";
import { HamburgerMenu } from "./hamburger-menu";
import { HomeLink } from "./home-link";
import { NavLinks } from "./nav-links";

interface HeaderClientProps {
  difficultyLevel: DifficultyLevelEnum;
  locale: PublicLocale;
  sessions: CouncilSession[];
}

export function HeaderClient({
  difficultyLevel,
  locale,
  sessions,
}: HeaderClientProps) {
  const pathname = usePathname();
  const showDifficultySelector = isMainPage(pathname);
  const showInterviewActions = isInterviewPage(pathname);
  // 難易度セレクタやインタビュー操作が並ぶと、スマートフォン幅では横幅が足りない
  const isCrowded = showDifficultySelector || showInterviewActions;
  // 多言語案内ページや日本語以外の表示言語ではルビを付けないため、切り替えを出さない
  const showRubyToggle = canToggleRuby(pathname, locale);
  // ふりがなボタンが並ぶ下層ページも、スマートフォン幅ではサイト名が入りきらない
  const compactHomeLink = isCrowded || showRubyToggle;
  const headerSession = pickHeaderSession(sessions);
  const { nav } = getUiMessages(locale);
  // ヘッダーのふりがなボタンを出す幅と、それ未満でメニューにスイッチを出す幅を対にする。
  // 難易度セレクタ等が並ぶページは sm（500px）、それ以外は xs（360px）から入りきる
  const rubyPillClassName = isCrowded
    ? "hidden sm:inline-flex"
    : "hidden xs:inline-flex";
  const menuRubyToggleClassName = isCrowded ? "sm:hidden" : "xs:hidden";

  return (
    <header
      lang={locale}
      className="px-3 fixed top-4 left-0 right-0 z-40 max-w-[1440px] mx-auto"
    >
      <div className="rounded-2xl bg-mirai-surface shadow-mirai-md mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center gap-1.5 sm:gap-3 h-16">
          {/* Logo / Site Title */}
          <div className="flex items-center min-w-0">
            <HomeLink
              isHome={pathname === routes.home()}
              compact={compactHomeLink}
              locale={locale}
            />
          </div>

          {/* lg 以上で出す項目は、メニュー側で lg:hidden にしている（hamburger-menu.tsx） */}
          <NavLinks
            pathname={pathname}
            session={headerSession}
            locale={locale}
            className="hidden lg:flex"
          />

          {/* Navigation */}
          <nav
            className="flex shrink-0 items-center space-x-1 sm:space-x-2"
            aria-label={nav.secondaryNavLabel}
          >
            {showDifficultySelector && (
              <DifficultySelector
                currentLevel={difficultyLevel}
                locale={locale}
              />
            )}
            <LanguageToggle currentLocale={locale} className="hidden sm:flex" />
            {/* 狭い画面で隠すときは、メニューの中のスイッチで切り替える */}
            {showRubyToggle && (
              <RubyToggle variant="pill" className={rubyPillClassName} />
            )}
            {/* スマートフォン幅では、どのページでもメニューのすぐ左に言語ボタンを置く。
                360px 未満とインタビュー中は、メニューの中の言語選択で切り替える */}
            {!showInterviewActions && (
              <LanguageToggle
                currentLocale={locale}
                variant="compact"
                className="hidden xs:inline-flex sm:hidden"
              />
            )}
            {showInterviewActions && <InterviewHeaderActions />}
            <HamburgerMenu
              locale={locale}
              sessions={sessions}
              headerSession={headerSession}
              rubyToggleClassName={
                showRubyToggle ? menuRubyToggleClassName : undefined
              }
            />
          </nav>
        </div>
      </div>
    </header>
  );
}
