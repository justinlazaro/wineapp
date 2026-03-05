import { NextRequest, NextResponse } from "next/server"
import { searchWines } from "@/lib/wine-searcher"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const query = searchParams.get("q")?.trim()
  const vintage = searchParams.get("vintage") ?? undefined

  if (!query || query.length < 2) {
    return NextResponse.json({ error: "Query must be at least 2 characters" }, { status: 400 })
  }

  try {
    // Search Wine-Searcher API
    const apiResults = await searchWines(query, vintage)

    // Also search local DB
    const dbResults = await prisma.wine.findMany({
      where: {
        OR: [
          { name: { contains: query } },
          { producer: { contains: query } },
          { region: { contains: query } },
          { varietal: { contains: query } },
        ],
        ...(vintage ? { vintage: Number(vintage) } : {}),
      },
      include: { criticScores: true },
      take: 10,
    })

    // Merge results: DB wines take precedence, API results fill the rest
    const dbIds = new Set(dbResults.map((w) => w.lwinId).filter(Boolean))
    const freshApiResults = apiResults.filter((w) => !dbIds.has(w.id))

    return NextResponse.json({
      results: [
        ...dbResults.map((w) => ({
          id: w.id,
          name: w.name,
          producer: w.producer,
          vintage: w.vintage,
          region: w.region,
          country: w.country,
          varietal: w.varietal,
          type: w.type,
          source: "db" as const,
          criticScores: w.criticScores,
        })),
        ...freshApiResults.map((w) => ({
          ...w,
          source: "api" as const,
        })),
      ],
    })
  } catch {
    return NextResponse.json({ error: "Search failed" }, { status: 500 })
  }
}
