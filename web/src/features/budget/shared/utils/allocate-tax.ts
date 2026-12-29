/** Annual tax input upper bound, in whole yen. */
export const MAX_TAX_YEN = 99_999_999;

type Weight = { number: number; weight: number };

/** Ties in the largest remainder go to larger weights, then lower category numbers. */
export function allocateTax(
  tax: number,
  weights: readonly Weight[]
): Map<number, number> {
  if (!Number.isInteger(tax) || tax < 0 || tax > MAX_TAX_YEN) {
    throw new RangeError("Tax is out of range");
  }
  if (
    weights.some(({ weight }) => !Number.isSafeInteger(weight) || weight < 0) ||
    new Set(weights.map(({ number }) => number)).size !== weights.length
  ) {
    throw new RangeError("Invalid budget weights");
  }
  const zero = BigInt(0);
  const total = weights.reduce((sum, { weight }) => sum + BigInt(weight), zero);
  if (total <= zero) {
    throw new RangeError("Budget weights must have a positive total");
  }

  const amount = BigInt(tax);
  const shares = weights.map(({ number, weight }) => {
    const product = amount * BigInt(weight);
    return {
      number,
      weight,
      yen: Number(product / total),
      remainder: product % total,
    };
  });
  const left = tax - shares.reduce((sum, share) => sum + share.yen, 0);
  const extra = new Set(
    [...shares]
      .sort((a, b) => {
        if (a.remainder !== b.remainder) {
          return a.remainder > b.remainder ? -1 : 1;
        }
        return b.weight - a.weight || a.number - b.number;
      })
      .slice(0, left)
      .map((share) => share.number)
  );

  return new Map(
    shares.map(({ number, yen }) => [number, yen + (extra.has(number) ? 1 : 0)])
  );
}
