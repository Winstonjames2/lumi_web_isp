import { NextResponse } from "next/server";

export function json(value: unknown, status = 200) {
  return NextResponse.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export function failure(detail: string, status: number) {
  return json({ detail }, status);
}

export function databaseFailure(error: { code: string; message: string }) {
  if (error.code === "42501")
    return failure("You don't have access to this action.", 403);
  if (error.code === "P0002" || error.code === "PGRST116")
    return failure("Record not found.", 404);
  if (error.code === "23505")
    return failure(
      "This record already exists or has already been reviewed.",
      409,
    );
  if (error.code.startsWith("22") || error.code.startsWith("23"))
    return failure("Check the submitted fields and related records.", 400);
  return failure(
    "Lumi could not load or save this record. Check the Supabase setup.",
    502,
  );
}

export type Fields = Record<string, unknown>;
export function pick(fields: Fields, names: string[]) {
  return Object.fromEntries(
    names.filter((name) => name in fields).map((name) => [name, fields[name]]),
  );
}
