export type Currency = "USD" | "AUD" | "EUR";

/**
 * Value Object representing a non-negative monetary amount in integer minor units (cents).
 */
export class Money {
  readonly cents: number;
  readonly currency: Currency;

  private constructor(cents: number, currency: Currency) {
    this.cents = cents;
    this.currency = currency;
    Object.freeze(this);
  }

  static of(cents: number, currency: Currency): Money {
    if (!Number.isInteger(cents) || cents < 0) {
      throw new Error(`Money cents must be a non-negative integer, got ${cents}.`);
    }
    return new Money(cents, currency);
  }

  static zero(currency: Currency): Money {
    return Money.of(0, currency);
  }

  add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error(
        `Cannot add ${other.currency} to ${this.currency} without explicit conversion.`
      );
    }
    return Money.of(this.cents + other.cents, this.currency);
  }

  multiply(quantity: number): Money {
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new Error(`Quantity must be a non-negative integer, got ${quantity}.`);
    }
    return Money.of(this.cents * quantity, this.currency);
  }

  equals(other: Money): boolean {
    return this.cents === other.cents && this.currency === other.currency;
  }

  format(): string {
    return `${this.currency} ${(this.cents / 100).toFixed(2)}`;
  }
}
