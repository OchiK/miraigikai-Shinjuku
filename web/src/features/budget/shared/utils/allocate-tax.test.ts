import { describe, expect, it } from "vitest";
import { EXPENDITURE } from "../budget-data";
import { allocateTax, MAX_TAX_YEN } from "./allocate-tax";

const weights = EXPENDITURE.map(({ number, funding }) => ({
  number,
  weight: funding.general,
}));

describe("allocateTax", () => {
  it("allocates ¥100,000 according to the FY2026 general-fund weights", () => {
    expect([...allocateTax(100_000, weights).values()]).toEqual([
      641, 12_231, 6_188, 3_833, 17_748, 19_193, 10_045, 8_133, 5_008, 13_464,
      1_634, 1_638, 244,
    ]);
  });

  it.each([
    0,
    1,
    1_000,
    50_000,
    123_457,
    MAX_TAX_YEN,
  ])("allocates exactly %i yen", (tax) => {
    const rows = [...allocateTax(tax, weights).values()];
    expect(rows.every((row) => Number.isInteger(row) && row >= 0)).toBe(true);
    expect(rows.reduce((sum, row) => sum + row, 0)).toBe(tax);
  });

  it("breaks remainder ties by larger weight, then lower official number", () => {
    expect(
      allocateTax(2, [
        { number: 2, weight: 1 },
        { number: 3, weight: 3 },
      ])
    ).toEqual(
      new Map([
        [2, 0],
        [3, 2],
      ])
    );
    expect(
      allocateTax(1, [
        { number: 3, weight: 1 },
        { number: 2, weight: 1 },
      ])
    ).toEqual(
      new Map([
        [3, 0],
        [2, 1],
      ])
    );
  });

  it("preserves one-unit weight differences beyond safe Number arithmetic", () => {
    const larger = Number.MAX_SAFE_INTEGER;
    expect(
      allocateTax(1, [
        { number: 1, weight: larger - 1 },
        { number: 2, weight: larger },
      ])
    ).toEqual(
      new Map([
        [1, 0],
        [2, 1],
      ])
    );
  });

  it.each([
    -1,
    0.5,
    Number.NaN,
    MAX_TAX_YEN + 1,
  ])("rejects invalid tax without echoing the input", (tax) => {
    expect(() => allocateTax(tax, weights)).toThrow(
      new RangeError("Tax is out of range")
    );
  });

  it("rejects empty, zero-total, or invalid weights", () => {
    expect(() => allocateTax(1, [])).toThrow(RangeError);
    expect(() => allocateTax(1, [{ number: 1, weight: 0 }])).toThrow(
      RangeError
    );
    expect(() => allocateTax(1, [{ number: 1, weight: -1 }])).toThrow(
      RangeError
    );
    expect(() => allocateTax(1, [{ number: 1, weight: 0.5 }])).toThrow(
      RangeError
    );
  });

  it("rejects duplicate category numbers", () => {
    expect(() =>
      allocateTax(3, [
        { number: 1, weight: 1 },
        { number: 1, weight: 2 },
      ])
    ).toThrow(RangeError);
  });
});
