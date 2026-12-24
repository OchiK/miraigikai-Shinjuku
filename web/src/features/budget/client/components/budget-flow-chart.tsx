"use client";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { X } from "lucide-react";
import { type CSSProperties, type MouseEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BudgetMessages } from "../../shared/budget-messages";
import type { FundingKey } from "../../shared/types";
import type { FundingFlow } from "../../shared/utils/build-funding-flow";
import { formatBudgetAmount } from "../../shared/utils/format-budget";
import {
  type FlowSelection,
  isSameSelection,
  selectFlowLinks,
} from "../../shared/utils/select-flow-links";
import { FUNDING_COLORS } from "../utils/funding-colors";
import { BudgetFlowBands } from "./budget-flow-bands";
import { BudgetFlowDetail } from "./budget-flow-detail";

type Props = {
  flow: FundingFlow;
  messages: BudgetMessages["flow"];
  locale: PublicLocale;
};

/**
 * 段の高さに合わせた縦長のラベルになるため、rounded-full は使わない。
 * scroll-m* は、固定ヘッダーと下端の内訳にフォーカス先が隠れるのを防ぐ。
 */
const labelClassName =
  "absolute h-auto scroll-mt-24 scroll-mb-72 gap-0 rounded-md py-0 text-mirai-text text-xs leading-tight hover:bg-neutral-200 hover:text-mirai-text aria-pressed:bg-neutral-100/80 md:text-sm";
const amountClassName =
  "whitespace-nowrap font-normal text-mirai-text-secondary tabular-nums";

export function BudgetFlowChart({ flow, messages, locale }: Props) {
  const { height, funding, spending, links } = flow;
  const [selection, setSelection] = useState<FlowSelection | null>(null);
  const lastPressed = useRef<HTMLButtonElement>(null);

  const selectedLinks = selectFlowLinks(links, selection);
  const isFundingActive = (key: FundingKey) =>
    selectedLinks.some((link) => link.key === key);
  const isSpendingActive = (name: string) =>
    selectedLinks.some((link) => link.name === name);
  /** 財源を選んでいる間は、使い道の側にその財源からの金額を出す */
  const spendingAmount = (node: { name: string; value: number }) =>
    selection?.side === "funding"
      ? (selectedLinks.find((link) => link.name === node.name)?.value ?? 0)
      : node.value;

  const toggle = (
    event: MouseEvent<HTMLButtonElement>,
    next: FlowSelection
  ) => {
    lastPressed.current = event.currentTarget;
    setSelection((current) => (isSameSelection(current, next) ? null : next));
  };
  const clear = (event: MouseEvent<HTMLButtonElement>) => {
    setSelection(null);
    // 解除ボタンは消えるため、選んでいた項目へフォーカスを戻す。
    // キーボード操作（detail が 0）のときだけ、その項目が見える位置まで動かす
    lastPressed.current?.focus({ preventScroll: event.detail > 0 });
  };

  return (
    // ルビが付くとラベルの高さが変わり、帯とずれるため対象から外す
    <div role="group" aria-label={messages.chartLabel} className="no-rubyful">
      <div className="flex justify-between pb-3 font-bold text-mirai-text-muted text-xs">
        <span>{messages.from}</span>
        <span>{messages.to}</span>
      </div>
      {/* モバイルでは財源のラベルを棒の上に置くため、先頭の1段分を空ける */}
      <div className="pt-12 md:pt-0">
        <div className="relative flex gap-2" style={{ height }}>
          <div className="relative w-2 shrink-0 md:w-28 pc:w-40">
            {funding.map((node) => {
              const item: FlowSelection = { side: "funding", id: node.key };
              return (
                <div key={node.key}>
                  <Button
                    variant="ghost"
                    aria-pressed={isSameSelection(selection, item)}
                    onClick={(event) => toggle(event, item)}
                    className={cn(
                      labelClassName,
                      "-translate-y-full top-[calc(var(--bar-y)-4px)] left-0 z-10 min-h-11 w-max max-w-28 flex-col items-start whitespace-normal bg-card/70 px-1 text-left md:top-(--slot-y) md:right-3 md:left-0 md:h-(--slot-height) md:w-auto md:max-w-none md:translate-y-0 md:items-end md:bg-transparent md:px-2 md:text-right"
                    )}
                    style={
                      {
                        "--bar-y": `${node.y}px`,
                        "--slot-y": `${node.slotY}px`,
                        "--slot-height": `${node.slotHeight}px`,
                      } as CSSProperties
                    }
                  >
                    <span>{messages.funding[node.key]}</span>
                    <span className={amountClassName}>
                      {formatBudgetAmount(node.value, locale)}
                    </span>
                  </Button>
                  <div
                    className={cn(
                      "absolute right-0 min-h-0.5 w-2 rounded-sm transition-opacity",
                      FUNDING_COLORS[node.key].bar,
                      !isFundingActive(node.key) && "opacity-25"
                    )}
                    style={{ top: node.y, height: node.height }}
                  />
                </div>
              );
            })}
          </div>
          <BudgetFlowBands
            height={height}
            links={links}
            activeLinks={selection && selectedLinks}
            messages={messages}
            locale={locale}
          />
          <div className="relative w-27 shrink-0 md:w-32 pc:w-56">
            {spending.map((node) => {
              const item: FlowSelection = { side: "spending", id: node.name };
              const isActive = isSpendingActive(node.name);
              return (
                <div key={node.name}>
                  <div
                    className={cn(
                      "absolute left-0 min-h-0.5 w-2 rounded-sm bg-neutral-800 transition-opacity",
                      !isActive && "opacity-25"
                    )}
                    style={{ top: node.y, height: node.height }}
                  />
                  <Button
                    variant="ghost"
                    aria-pressed={isSameSelection(selection, item)}
                    onClick={(event) => toggle(event, item)}
                    className={cn(
                      labelClassName,
                      "right-0 left-3 flex-col items-start justify-center px-1 text-left md:px-2 pc:flex-row pc:items-center pc:justify-between pc:gap-2"
                    )}
                    style={{ top: node.slotY, height: node.slotHeight }}
                  >
                    <span lang="ja">{node.name}</span>
                    <span className={amountClassName}>
                      {formatBudgetAmount(spendingAmount(node), locale)}
                    </span>
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 図が画面より長くても、選んだ項目の内訳が見えるように下端へ留める */}
      <div
        className={cn(
          "sticky bottom-3 z-20",
          selection &&
            "mt-4 rounded-md bg-neutral-100 px-3 pt-1 pb-3 shadow-mirai-md md:px-4"
        )}
      >
        {/* 選んだときの変化を読み上げられるよう、未選択でも要素は残す */}
        <div role="status">
          {selection && (
            <BudgetFlowDetail
              selection={selection}
              links={selectedLinks}
              messages={messages}
              locale={locale}
              total={spending.reduce((sum, node) => sum + node.value, 0)}
            />
          )}
        </div>
        {selection && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-1 right-1 size-11"
            aria-label={messages.clear}
            onClick={clear}
          >
            <X aria-hidden="true" strokeWidth={2.75} />
          </Button>
        )}
      </div>
    </div>
  );
}
