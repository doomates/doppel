"use server";

import { cookies } from "next/headers";

import { isSiteLanguage, LANGUAGE_COOKIE } from "./site-language";

export async function setSiteLanguage(language: string): Promise<void> {
  if (!isSiteLanguage(language)) return;
  (await cookies()).set(LANGUAGE_COOKIE, language, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 365 * 24 * 60 * 60,
  });
}
