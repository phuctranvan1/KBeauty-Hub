import { getAuth } from "@clerk/express";
import type { Request } from "express";

export function getOwnerKey(req: Request): string {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (userId) return `user:${userId}`;

  const cookieKey = req.cookies?.["kb_guest"];
  if (typeof cookieKey === "string" && cookieKey.length > 0) {
    return `guest:${cookieKey}`;
  }
  return "";
}

export function ensureGuestCookie(
  req: Request,
  res: import("express").Response,
): string {
  const auth = getAuth(req);
  if (auth?.userId) return `user:${auth.userId}`;

  let key = req.cookies?.["kb_guest"];
  if (typeof key !== "string" || key.length === 0) {
    key =
      Math.random().toString(36).slice(2) +
      Date.now().toString(36) +
      Math.random().toString(36).slice(2);
    res.cookie("kb_guest", key, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24 * 90,
      path: "/",
    });
  }
  return `guest:${key}`;
}
