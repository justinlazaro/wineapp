import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { z } from "zod"

const schema = z.object({
  wineId: z.string(),
  score: z.number().int().min(50).max(100).optional(),
  tastingNote: z.string().max(2000).optional(),
  dateTasted: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 })
  }

  const { wineId, score, tastingNote, dateTasted } = parsed.data

  const review = await prisma.userReview.upsert({
    where: { userId_wineId: { userId: session.user.id, wineId } },
    create: {
      userId: session.user.id,
      wineId,
      score,
      tastingNote,
      dateTasted: dateTasted ? new Date(dateTasted) : null,
    },
    update: {
      score,
      tastingNote,
      dateTasted: dateTasted ? new Date(dateTasted) : null,
    },
  })

  return NextResponse.json(review)
}
