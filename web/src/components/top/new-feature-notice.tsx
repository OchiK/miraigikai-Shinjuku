import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";
import { routes } from "@/lib/routes";

/**
 * トップページ最上部の新機能のお知らせ（いまは予算ページ）。
 * md 未満ではヘッダーが本文に重なるため、その分だけ上に余白をとる。
 */
export function NewFeatureNotice({ locale = "ja" }: { locale?: PublicLocale }) {
  const { newFeature } = getUiMessages(locale).home;

  return (
    <Container className="pt-24 pb-4 md:pt-4">
      <Link
        lang={locale}
        href={routes.budget()}
        className="flex min-h-11 items-center gap-3 rounded-xl bg-mirai-featured px-4 py-3 text-mirai-featured-text shadow-mirai-sm transition-colors hover:bg-terracotta-300 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-mirai-accent-text"
      >
        <span className="shrink-0 rounded-full bg-background px-3 py-1 font-bold text-mirai-accent-text text-xs">
          {newFeature.badge}
        </span>
        <span className="flex-1 font-bold text-sm leading-relaxed md:text-base">
          {newFeature.text}
        </span>
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0"
          strokeWidth={2.75}
        />
      </Link>
    </Container>
  );
}
