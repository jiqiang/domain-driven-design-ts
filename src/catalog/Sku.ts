/**
 * Value Object representing a PageTurn catalog book SKU (e.g. "BK-1001").
 */
export class Sku {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
    Object.freeze(this);
  }

  static create(raw: string): Sku {
    const normalized = raw.trim().toUpperCase();
    if (!/^BK-\d{4,}$/.test(normalized)) {
      throw new Error(`Invalid SKU "${raw}". Expected format like BK-1001.`);
    }
    return new Sku(normalized);
  }

  equals(other: Sku): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
