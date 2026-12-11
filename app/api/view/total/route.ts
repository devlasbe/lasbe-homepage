export const dynamic = "force-dynamic";

import { db } from "@/utils/firebase";
import { collection, getAggregateFromServer, sum } from "firebase/firestore";
import { NextResponse } from "next/server";
import type { TotalViewCountResponseType, ErrorResponseType } from "../view.types";

export async function GET(): Promise<
  NextResponse<TotalViewCountResponseType | ErrorResponseType>
> {
  try {
    const snapshot = await getAggregateFromServer(collection(db, "view"), { total: sum("count") });
    const total = snapshot.data().total;

    return NextResponse.json({ total });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to get total view count" }, { status: 500 });
  }
}
