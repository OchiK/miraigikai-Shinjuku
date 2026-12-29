import { describe, expect, it } from "vitest";
import { parseTaxInput } from "./parse-tax-input";

describe("parseTaxInput", () => {
  it.each([
    ["１００，０００", 100_000],
    ["100,000円", 100_000],
    ["¥100000", 100_000],
    ["　￥ １００ ０００　", 100_000],
    [" 0 ", 0],
    ["1", 1],
    ["99,999,999", 99_999_999],
  ])("parses %s as %i yen", (input, value) => {
    expect(parseTaxInput(input)).toEqual({ ok: true, value });
  });

  it.each(["", "　 ", "\t"])("rejects blank input", (input) => {
    expect(parseTaxInput(input)).toEqual({ ok: false, reason: "empty" });
  });

  it.each([
    "tax",
    "1.5",
    "-1000",
    "+1",
    "10万",
    "12,34",
    "1,,000",
    "¥10円",
    "10¥",
    "円10",
    "1円00",
    "¥",
    "1 00",
    "1,000 000",
    "⑩",
    "1e6",
    "10\n000",
  ])("rejects malformed input %s", (input) => {
    expect(parseTaxInput(input)).toEqual({ ok: false, reason: "invalid" });
  });

  it.each([
    "100,000,000",
    "9".repeat(400),
  ])("rejects amounts above the limit", (input) => {
    expect(parseTaxInput(input)).toEqual({ ok: false, reason: "tooLarge" });
  });
});
