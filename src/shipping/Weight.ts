/**
 * Value Object representing a positive parcel item weight in whole grams.
 */
export class Weight {
  readonly grams: number;

  private constructor(grams: number) {
    this.grams = grams;
    Object.freeze(this);
  }

  static fromGrams(grams: number): Weight {
    if (!Number.isInteger(grams) || grams <= 0) {
      throw new Error(`Weight must be a positive whole number of grams, got ${grams}.`);
    }
    return new Weight(grams);
  }

  add(other: Weight): Weight {
    return Weight.fromGrams(this.grams + other.grams);
  }

  toKilograms(): number {
    return this.grams / 1000;
  }

  isHeavyParcel(): boolean {
    return this.grams >= 5000;
  }

  equals(other: Weight): boolean {
    return this.grams === other.grams;
  }
}
