import { getDateString } from "@/utils/date";
import { db } from "@/utils/firebase";
import { doc, increment, setDoc } from "firebase/firestore";
import { limitRequest, RATE_LIMIT_ERROR_MESSAGE, VIEW_REQUEST_LIMIT } from "@/utils/rateLimit";
import { NextRequest, NextResponse } from "next/server";
import type { IncrementResponseType, ErrorResponseType } from "../view.types";

export async function POST(request: NextRequest): Promise<
  NextResponse<IncrementResponseType | ErrorResponseType>
> {
  const retry = limitRequest(request.headers.get("x-real-ip"), "view-increment", VIEW_REQUEST_LIMIT);
  if (retry) return NextResponse.json({ error: RATE_LIMIT_ERROR_MESSAGE }, { status: 429, headers: { "Retry-After": String(retry) } });
  try {
    const today = getDateString();
    const docRef = doc(db, "view", today);
    await setDoc(docRef, { count: increment(1) }, { merge: true });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to increment view count" }, { status: 500 });
  }
}
