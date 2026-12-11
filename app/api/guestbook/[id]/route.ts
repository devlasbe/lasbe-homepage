import { db } from "@/utils/firebase";
import { limitRequest, RATE_LIMIT_ERROR_MESSAGE } from "@/utils/rateLimit";
import { deleteDoc, doc, getDoc } from "firebase/firestore";
import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "../password";
import { GUESTBOOK_DELETE_PASSWORD_MAX_LENGTH, GUESTBOOK_REQUEST_LIMITS } from "@/constants/guestbook";

type RoutePropsType = { params: Promise<{ id: string }> };

export async function DELETE(request: NextRequest, props: RoutePropsType) {
  const retry = limitRequest(request.headers.get("x-real-ip"), "guestbook-delete", GUESTBOOK_REQUEST_LIMITS.delete);
  if (retry) return NextResponse.json({ error: RATE_LIMIT_ERROR_MESSAGE }, { status: 429, headers: { "Retry-After": String(retry) } });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 }); }
  if (typeof body !== "object" || body === null || !("password" in body) || typeof body.password !== "string" || body.password.length === 0 || body.password.length > GUESTBOOK_DELETE_PASSWORD_MAX_LENGTH) return NextResponse.json({ error: "비밀번호를 입력해 주세요." }, { status: 400 });
  try {
    const { id } = await props.params;
    const reference = doc(db, "guestbook", id);
    const snapshot = await getDoc(reference);
    if (!snapshot.exists()) return NextResponse.json({ error: "삭제할 글을 찾을 수 없습니다." }, { status: 404 });
    const hash = snapshot.data().passwordHash;
    if (typeof hash !== "string" || !(await verifyPassword(body.password, hash))) return NextResponse.json({ error: "비밀번호가 일치하지 않습니다. 다시 입력해 주세요." }, { status: 401 });
    await deleteDoc(reference);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "방명록을 삭제하지 못했습니다. 다시 시도해 주세요." }, { status: 500 });
  }
}
