import type { Book } from "@/lib/types";

/**
 * Server-side reads of the `books` collection via the Firestore REST API.
 *
 * The app was originally client-only, so crawlers saw a loading skeleton. These
 * helpers let the server components render real content and return a genuine
 * 404 for a missing book. REST is used (rather than firebase-admin) because it
 * only needs the public web config that is already deployed, and works when no
 * service-account key is configured.
 */

export type ServerResult<T> =
  | { status: "ok"; data: T }
  | { status: "not-found" }
  | { status: "error" };

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

const BASE_URL = PROJECT_ID
  ? `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`
  : null;

/** Firestore stores every value as a typed wrapper; unwrap it recursively. */
function decodeValue(value: any): any {
  if (value == null) return null;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("timestampValue" in value) return new Date(value.timestampValue);
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) return (value.arrayValue.values ?? []).map(decodeValue);
  if ("mapValue" in value) return decodeFields(value.mapValue.fields);
  return null;
}

function decodeFields(fields: Record<string, any> = {}): Record<string, any> {
  const decoded: Record<string, any> = {};
  for (const [key, value] of Object.entries(fields)) {
    decoded[key] = decodeValue(value);
  }
  return decoded;
}

function docToBook(doc: any): Book {
  const fields = decodeFields(doc.fields);
  return {
    id: doc.name?.split("/").pop() ?? fields.id ?? "",
    title: fields.title ?? "",
    author: fields.author ?? "",
    price: typeof fields.price === "number" ? fields.price : 0,
    description: fields.description ?? "",
    coverImage: fields.coverImage ?? "",
    downloadUrl: fields.downloadUrl,
    featured: Boolean(fields.featured),
    rating: typeof fields.rating === "number" ? fields.rating : undefined,
    reviews: typeof fields.reviews === "number" ? fields.reviews : undefined,
    createdAt: fields.createdAt instanceof Date ? fields.createdAt : undefined,
  };
}

/** Fetch a single book. Distinguishes "missing" (404) from "unavailable". */
export async function getBookById(id: string): Promise<ServerResult<Book>> {
  if (!BASE_URL || !API_KEY) return { status: "error" };

  try {
    const res = await fetch(
      `${BASE_URL}/books/${encodeURIComponent(id)}?key=${API_KEY}`,
      { next: { revalidate: 300 } }
    );

    if (res.status === 404) return { status: "not-found" };
    if (!res.ok) return { status: "error" };

    return { status: "ok", data: docToBook(await res.json()) };
  } catch {
    return { status: "error" };
  }
}

/** Fetch every book, following pagination. */
export async function getAllBooks(): Promise<ServerResult<Book[]>> {
  if (!BASE_URL || !API_KEY) return { status: "error" };

  const books: Book[] = [];
  let pageToken: string | undefined;

  try {
    do {
      const params = new URLSearchParams({ key: API_KEY, pageSize: "300" });
      if (pageToken) params.set("pageToken", pageToken);

      const res = await fetch(`${BASE_URL}/books?${params.toString()}`, {
        next: { revalidate: 300 },
      });
      if (!res.ok) return { status: "error" };

      const json = await res.json();
      for (const doc of json.documents ?? []) books.push(docToBook(doc));
      pageToken = json.nextPageToken || undefined;
    } while (pageToken);

    return { status: "ok", data: books };
  } catch {
    return { status: "error" };
  }
}

/** Featured books, newest first. */
export async function getFeaturedBooks(limit = 8): Promise<ServerResult<Book[]>> {
  const result = await getAllBooks();
  if (result.status !== "ok") return result;

  const featured = result.data
    .filter((book) => book.featured)
    .sort(
      (a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)
    )
    .slice(0, limit);

  return { status: "ok", data: featured };
}
