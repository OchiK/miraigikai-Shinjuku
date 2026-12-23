"use client";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { Info } from "lucide-react";
import { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";

/** Figmaデザイン準拠のレビュー完了チェックアイコン */
function ReviewCheckIcon({
  className,
  label,
}: {
  className?: string;
  label: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={label}
      className={className}
    >
      <circle cx="8" cy="8" r="8" className="fill-primary" />
      <path
        d="M5 8L7 10L11 6"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
  /** 表示言語。アイコンの読み上げ名に使う。省略時は日本語 */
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
        <button
          type="button"
          lang={locale}
          className="relative top-[1px] ml-0.5 inline-flex items-center"
          onClick={() => setOpen(true)}
        >
          <ReviewCheckIcon label={card.reviewComplete} className="size-5" />
        </button>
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
