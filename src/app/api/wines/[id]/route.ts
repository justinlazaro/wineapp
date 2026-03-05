import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getWineScores } from "@/lib/wine-searcher"
import { auth } from "@/auth"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  try {
    let wine = await prisma.wine.findUnique({
      where: { id },
      include: {
        criticScores: { orderBy: { score: "desc" } },
        userReviews: {
          include: { user: { select: { name: true, image: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    })

    if (!wine) {
      return NextResponse.json({ error: "Wine not found" }, { status: 404 })
    }

    // Refresh scores if older than 24h or none exist
    const stale =
      wine.criticScores.length === 0 ||
      wine.criticScores.some(
        (s) => Date.now() - s.fetchedAt.getTime() > 24 * 60 * 60 * 1000
      )

    if (stale) {
      const freshScores = await getWineScores(
        `${wine.producer} ${wine.name}`,
        wine.vintage ?? undefined
      )

      if (freshScores.length > 0) {
        await Promise.all(
          freshScores.map((s) =>
            prisma.criticScore.upsert({
              where: { wineId_source: { wineId: wine!.id, source: s.source } },
              create: { wineId: wine!.id, ...s },
              update: { score: s.score, reviewer: s.reviewer, note: s.note, fetchedAt: new Date() },
            })
          )
        )

        wine = await prisma.wine.findUnique({
          where: { id },
          include: {
            criticScores: { orderBy: { score: "desc" } },
            userReviews: {
              include: { user: { select: { name: true, image: true } } },
              orderBy: { createdAt: "desc" },
            },
          },
        })
      }
    }

    // Community average score
    const reviews = wine!.userReviews.filter((r) => r.score != null)
    const communityScore =
      reviews.length > 0
        ? Math.round(reviews.reduce((acc, r) => acc + r.score!, 0) / reviews.length)
        : null

    return NextResponse.json({ ...wine, communityScore, reviewCount: reviews.length })
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  // Create a new wine entry from API result
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const wine = await prisma.wine.create({
      data: {
        name: body.name,
        producer: body.producer,
        vintage: body.vintage,
        region: body.region,
        country: body.country,
        varietal: body.varietal,
        type: body.type ?? "RED",
        lwinId: body.lwinId ?? body.id,
      },
    })

    // Save initial scores if provided
    if (body.criticScores?.length > 0) {
      await Promise.all(
        body.criticScores.map((s: { source: string; score: number; reviewer?: string }) =>
          prisma.criticScore.upsert({
            where: { wineId_source: { wineId: wine.id, source: s.source } },
            create: { wineId: wine.id, source: s.source, score: s.score, reviewer: s.reviewer },
            update: { score: s.score, reviewer: s.reviewer },
          })
        )
      )
    }

    return NextResponse.json(wine, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
