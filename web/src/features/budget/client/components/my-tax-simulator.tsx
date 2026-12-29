"use client";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { Check, ChevronDown, ExternalLink } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";
import { NO_RUBYFUL_CLASS } from "@/lib/rubyful/should-enable-rubyful";
import { cn } from "@/lib/utils";
import { BUDGET_FISCAL_YEAR } from "../../shared/budget-data";
import { getMyTaxMessages, MY_TAX_SOURCES } from "../../shared/my-tax-messages";
import {
  parseTaxInput,
  type TaxInputError,
} from "../../shared/utils/parse-tax-input";
import { MyTaxResult } from "./my-tax-result";

const EXAMPLES = [50_000, 100_000, 150_000, 200_000, 300_000];

type Result = { kind: "example" | "personal"; yen: number };
type SimulatorState =
  | Result
  | { kind: "error"; reason: TaxInputError }
  | { kind: "idle" };

export function MyTaxSimulator({ locale }: { locale: PublicLocale }) {
  const messages = getMyTaxMessages(locale);
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<SimulatorState>({ kind: "idle" });
  const result =
    state.kind === "example" || state.kind === "personal" ? state : null;
  const error = state.kind === "error" ? messages.errors[state.reason] : null;
  const roundedDaily = result
    ? Math.round(result.yen / BUDGET_FISCAL_YEAR.days)
    : 0;
  const dailyLabel =
    roundedDaily === 0
      ? messages.underOne
      : messages.daily(messages.yen(roundedDaily));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseTaxInput(input.current?.value ?? "");
    setState(
      parsed.ok
        ? { kind: "personal", yen: parsed.value }
        : { kind: "error", reason: parsed.reason }
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={submit}
        className="space-y-5 rounded-xl bg-card p-5 shadow-mirai-sm md:p-8"
      >
        <fieldset className="space-y-3">
          <legend className="font-bold font-heading text-xl">
            {messages.examples}
          </legend>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((yen) => {
              const selected = state.kind === "example" && state.yen === yen;
              return (
                <Button
                  key={yen}
                  type="button"
                  variant="outline"
                  className="h-11 border-0 bg-background aria-pressed:bg-sage-200"
                  aria-pressed={selected}
                  onClick={() => setState({ kind: "example", yen })}
                >
                  <Check
                    aria-hidden="true"
                    strokeWidth={2.75}
                    className={cn("size-4", !selected && "invisible")}
                  />
                  {messages.exampleButton(yen)}
                </Button>
              );
            })}
          </div>
        </fieldset>
        <fieldset className="space-y-2">
          <legend className="font-bold font-heading text-xl">
            {messages.enterAmount}
          </legend>
          <label htmlFor="my-tax-amount" className="block font-bold">
            <span>{messages.inputLabel}</span>{" "}
            <span className="font-normal text-mirai-text-muted">
              ({messages.inputUnit})
            </span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            {/* No name attribute. A native submit before hydration must omit this value. */}
            <Input
              ref={input}
              id="my-tax-amount"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-invalid={error ? true : undefined}
              aria-describedby={
                error ? "my-tax-privacy my-tax-error" : "my-tax-privacy"
              }
              className={`${NO_RUBYFUL_CLASS} h-11 min-w-36 flex-1 rounded-full border-neutral-600 bg-background px-4 text-base shadow-mirai-sm tabular-nums focus-visible:ring-mirai-accent-text md:text-base`}
            />
            <Button type="submit" className="h-11">
              {messages.submit}
            </Button>
          </div>
          {state.kind === "error" ? (
            <p
              key={state.reason}
              id="my-tax-error"
              role="alert"
              className="font-bold text-mirai-accent-text"
            >
              {error}
            </p>
          ) : null}
        </fieldset>
        <p id="my-tax-privacy" className="text-mirai-text-muted text-sm">
          {messages.privacy}
        </p>
      </form>
      <details className="group rounded-xl bg-mirai-surface-sunken px-5">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md py-2 font-bold text-mirai-accent-text focus-visible:outline-2 focus-visible:outline-mirai-accent-text [&::-webkit-details-marker]:hidden">
          <span>{messages.helpHeading}</span>
          <ChevronDown
            aria-hidden="true"
            className="size-4 shrink-0 group-open:rotate-180"
            strokeWidth={2.75}
          />
        </summary>
        <div className="space-y-2 pb-4">
          <p className="text-base leading-[1.9]">{messages.helpBody}</p>
          <p className="text-base leading-[1.9]">{messages.helpYear}</p>
          <a
            href={MY_TAX_SOURCES.calculator}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 font-bold text-mirai-accent-text underline underline-offset-4"
          >
            <span>{messages.helpLink}</span>
            <ExternalLink
              aria-hidden="true"
              className="size-4 shrink-0"
              strokeWidth={2.75}
            />
            <span className="sr-only">
              {getUiMessages(locale).factionStances.opensInNewTab}
            </span>
          </a>
        </div>
      </details>
      {state.kind === "idle" ? (
        <p className="text-mirai-text-muted leading-[1.9]">{messages.idle}</p>
      ) : null}
      <div
        role="status"
        aria-atomic="true"
        className={cn(NO_RUBYFUL_CLASS, result?.yen !== 0 && "sr-only")}
      >
        {result?.yen === 0 ? (
          <div className="rounded-xl bg-mirai-surface-sunken p-5 leading-[1.9]">
            {messages.zero}
          </div>
        ) : result ? (
          <div>
            {messages.resultLabel} {messages.yen(result.yen)}. {dailyLabel}
          </div>
        ) : null}
      </div>
      <MyTaxResult
        estimate={result && result.yen > 0 ? result : null}
        dailyLabel={dailyLabel}
        locale={locale}
      />
    </div>
  );
}
