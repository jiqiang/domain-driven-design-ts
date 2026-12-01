export class Isbn {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
    Object.freeze(this);
  }

  static create(raw: string): Isbn {
    const digits = raw.replace(/[\s-]+/g, "");
    if (!/^\d{13}$/.test(digits)) {
      throw new Error(`Invalid ISBN-13 "${raw}". Expected 13 digits.`);
    }
    return new Isbn(digits);
  }

  equals(other: Isbn): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}