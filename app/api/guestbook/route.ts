export const dynamic = "force-dynamic";

import { db } from "@/utils/firebase";
import { limitRequest, RATE_LIMIT_ERROR_MESSAGE } from "@/utils/rateLimit";
import { GUESTBOOK_LIMITS } from "@/constants/guestbook";
import { addDoc, collection, documentId, getDocs, limit, orderBy, query, startAfter, Timestamp } from "firebase/firestore";
import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "./password";
import { GUESTBOOK_CURSOR_LIMITS, GUESTBOOK_REQUEST_LIMITS } from "@/constants/guestbook";

type CursorType = { seconds: number; nanoseconds: number; id: string };

const parseCursor = (cursor: string): CursorType => {
  const value: unknown = JSON.parse(Buffer.from(cursor, "base64url").toString());
  if (typeof value !== "object" || value === null || !("seconds" in value) || !("nanoseconds" in value) || !("id" in value)) throw new Error("Invalid cursor");
  if (typeof value.seconds !== "number" || !Number.isInteger(value.seconds) || value.seconds < GUESTBOOK_CURSOR_LIMITS.minSeconds || value.seconds > GUESTBOOK_CURSOR_LIMITS.maxSeconds) throw new Error("Invalid cursor seconds");
  if (typeof value.nanoseconds !== "number" || !Number.isInteger(value.nanoseconds) || value.nanoseconds < 0 || value.nanoseconds >= GUESTBOOK_CURSOR_LIMITS.nanosecondsPerSecond) throw new Error("Invalid cursor nanoseconds");
  if (typeof value.id !== "string" || value.id.length === 0 || value.id.includes("/")) throw new Error("Invalid cursor id");
  return { seconds: value.seconds, nanoseconds: value.nanoseconds, id: value.id };
};

export async function GET(request: NextRequest) {
  try {
    const cursor = request.nextUrl.searchParams.get("cursor");
    let position: { seconds: number; nanoseconds: number; id: string } | null = null;
    if (cursor) {
      try {
        position = parseCursor(cursor);
      } catch {
        return NextResponse.json({ error: "잘못된 페이지 요청입니다." }, { status: 400 });
      }
    }
    const base = collection(db, "guestbook");
    const order = [orderBy("createdAt", "desc"), orderBy(documentId(), "desc")];
    const pageQuery = position
      ? query(base, ...order, startAfter(new Timestamp(position.seconds, position.nanoseconds), position.id), limit(GUESTBOOK_LIMITS.page + 1))
      : query(base, ...order, limit(GUESTBOOK_LIMITS.page + 1));
    const snapshot = await getDocs(pageQuery);
    const page = snapshot.docs.slice(0, GUESTBOOK_LIMITS.page);
    const entries = page.map((entry) => {
      const data = entry.data();
      if (typeof data.name !== "string" || typeof data.comment !== "string" || !(data.createdAt instanceof Timestamp)) throw new Error("Invalid guestbook entry");
      return { id: entry.id, name: data.name, comment: data.comment, createdAt: data.createdAt.toDate().toISOString() };
    });
    const last = page.at(-1);
    let nextCursor: string | null = null;
    if (snapshot.docs.length > GUESTBOOK_LIMITS.page && last) {
      const timestamp = last.data().createdAt;
      if (!(timestamp instanceof Timestamp)) throw new Error("Invalid timestamp");
      nextCursor = Buffer.from(JSON.stringify({ seconds: timestamp.seconds, nanoseconds: timestamp.nanoseconds, id: last.id })).toString("base64url");
    }
    return NextResponse.json({ entries, nextCursor });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "목록을 불러오지 못했습니다." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const retry = limitRequest(request.headers.get("x-real-ip"), "guestbook-post", GUESTBOOK_REQUEST_LIMITS.post);
  if (retry) return NextResponse.json({ error: RATE_LIMIT_ERROR_MESSAGE }, { status: 429, headers: { "Retry-After": String(retry) } });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 }); }
  if (typeof body !== "object" || body === null || !("name" in body) || !("password" in body) || !("comment" in body) || typeof body.name !== "string" || typeof body.password !== "string" || typeof body.comment !== "string" || !body.name.trim() || !body.password.trim() || !body.comment.trim() || body.name.length > GUESTBOOK_LIMITS.name || body.password.length > GUESTBOOK_LIMITS.password || body.comment.length > GUESTBOOK_LIMITS.comment) {
    return NextResponse.json({ error: "이름, 비밀번호, 댓글을 올바르게 입력해 주세요." }, { status: 400 });
  }
  try {
    const passwordHash = await hashPassword(body.password);
    const entry = await addDoc(collection(db, "guestbook"), { name: body.name.trim(), passwordHash, comment: body.comment.trim(), createdAt: Timestamp.now() });
    return NextResponse.json({ id: entry.id, success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "방명록을 등록하지 못했습니다. 다시 시도해 주세요." }, { status: 500 });
  }
}
