import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function requireAdmin(): Promise<NextResponse | null> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  return null;
}

export function parseId(raw: string): number | null {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

export async function ensureUniqueSlug(
  name: string,
  existsFn: (slug: string) => Promise<boolean>
): Promise<string> {
  const base = slugify(name) || "item";
  let candidate = base;
  let counter = 2;
  while (await existsFn(candidate)) {
    candidate = `${base}-${counter}`;
    counter++;
  }
  return candidate;
}
