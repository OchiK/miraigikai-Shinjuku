"use client";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { Check, Info } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";

/**
 * レビュー未完了時に記事上部に表示するバナー
 */
export function ReviewInProgressBanner() {
  return (
    <div className="flex gap-2 items-center rounded-2xl bg-neutral-200 px-4 py-2">
      <Info className="size-5 shrink-0 text-mirai-text" />
      <p className="text-[13px] font-medium leading-[1.5] text-mirai-text">
        この記事はAI生成による要約・下書きを含みます。公式一次資料との照合を順次進めており、今後内容が変更されることがあります。
      </p>
    </div>
  );
}

interface ReviewCompleteBadgeProps {
  /** 表示言語。ボタンの読み上げ名に使う。省略時は日本語 */
  locale?: PublicLocale;
}

/**
 * レビュー完了時に議案詳細のタイトル横に表示するチェックマーク。
 * ホバー＋タップでツールチップを表示する（スマホ対応）。
 * 一覧のカードには出さない（ほぼ全件に付き、目印にならないため）
 */
export function ReviewCompleteBadge({
  locale = "ja",
}: ReviewCompleteBadgeProps) {
  const { card, billDetail } = getUiMessages(locale);
  const [tooltipFirst, tooltipSecond] = billDetail.reviewCompleteTooltip;
  const [open, setOpen] = useState(false);

  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>
        {/* タップ領域は44px。負の余白で、見出しの行の高さと字間を変えない */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          lang={locale}
          aria-label={card.reviewComplete}
          className="-mx-2.5 -my-3 size-11 align-middle"
          onClick={() => setOpen(true)}
        >
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check aria-hidden="true" className="size-3.5" strokeWidth={2.75} />
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        align="start"
        lang={locale}
        className="bg-neutral-200 text-mirai-text font-medium text-xs rounded-lg px-4 py-2"
      >
        {tooltipFirst}
        <br />
        {tooltipSecond}
      </TooltipContent>
    </Tooltip>
  );
}
