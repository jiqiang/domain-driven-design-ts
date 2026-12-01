import { Sku } from "./Sku.ts";
import { Isbn } from "./Isbn.ts";

export type ListingStatus = "Draft" | "Published" | "Archived";

export interface DraftBookListingInput {
  sku: Sku;
  isbn: Isbn;
  title: string;
  author: string;
}

/**
 * Entity representing a book listing in the Catalog context.
 * Identified continuously by its domain `Sku` even as its title or status evolves.
 */
export class BookListing {
  readonly sku: Sku;
  readonly isbn: Isbn;
  private _title: string;
  private _author: string;
  private _status: ListingStatus;

  private constructor(
    sku: Sku,
    isbn: Isbn,
    title: string,
    author: string
  ) {
    this.sku = sku;
    this.isbn = isbn;
    this._title = title;
    this._author = author;
    this._status = "Draft";
  }

  static draft(params: DraftBookListingInput): BookListing {
    const cleanTitle = params.title.trim();
    const cleanAuthor = params.author.trim();
    if (!cleanTitle) {
      throw new Error("BookListing title cannot be empty.");
    }
    if (!cleanAuthor) {
      throw new Error("BookListing author cannot be empty.");
    }
    return new BookListing(params.sku, params.isbn, cleanTitle, cleanAuthor);
  }

  get title(): string {
    return this._title;
  }

  get author(): string {
    return this._author;
  }

  get status(): ListingStatus {
    return this._status;
  }

  rename(newTitle: string): void {
    if (this._status === "Archived") {
      throw new Error(`Cannot rename archived listing ${this.sku.toString()}.`);
    }
    const cleanTitle = newTitle.trim();
    if (!cleanTitle) {
      throw new Error("BookListing title cannot be empty.");
    }
    this._title = cleanTitle;
  }

  publish(): void {
    if (this._status !== "Draft") {
      throw new Error(
        `Cannot publish listing ${this.sku.toString()} from status "${this._status}".`
      );
    }
    this._status = "Published";
  }

  archive(): void {
    if (this._status === "Archived") {
      throw new Error(`Listing ${this.sku.toString()} is already archived.`);
    }
    this._status = "Archived";
  }

  equals(other: BookListing): boolean {
    return this.sku.equals(other.sku);
  }
}
