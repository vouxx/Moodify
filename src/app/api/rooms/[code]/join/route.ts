import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";

const DB_NAME = "moodify";
const COLLECTION = "rooms";
const MAX_PARTICIPANTS = 8;

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { code } = await params;

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const room = await db.collection(COLLECTION).findOne({ code });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    if (room.participants.length >= MAX_PARTICIPANTS) {
      return NextResponse.json({ error: "Room is full" }, { status: 400 });
    }

    const alreadyJoined = room.participants.some(
      (p: any) => p.spotifyId === session.user!.id
    );

    if (!alreadyJoined) {
      await db.collection(COLLECTION).updateOne(
        { code },
        {
          $push: {
            participants: {
              spotifyId: session.user.id,
              name: session.user.name || "참여자",
            },
          } as any,
        }
      );
    }

    return NextResponse.json({ ok: true, room });
  } catch (err) {
    console.error("[rooms/join] POST error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
