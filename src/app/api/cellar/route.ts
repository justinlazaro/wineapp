import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { z } from "zod"

const addSchema = z.object({
  wineId: z.string().optional(),
  // If wine doesn't exist yet, pass wine data to create it
  wine: z
    .object({
      name: z.string(),
      producer: z.string(),
      vintage: z.number().optional(),
      region: z.string().optional(),
      country: z.string().optional(),
      varietal: z.string().optional(),
      type: z.string().optional(),
      lwinId: z.string().optional(),
      criticScores: z
        .array(z.object({ source: z.string(), score: z.number(), reviewer: z.string().optional() }))
        .optional(),
    })
    .optional(),
  quantity: z.number().int().positive().default(1),
  bottleSize: z.string().default("750ml"),
  location: z.string().optional(),
  bin: z.string().optional(),
  purchasePrice: z.number().optional(),
  purchaseDate: z.string().optional(),
  purchasedFrom: z.string().optional(),
  drinkFrom: z.number().int().optional(),
  drinkUntil: z.number().int().optional(),
  notes: z.string().optional(),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const entries = await prisma.cellarEntry.findMany({
    where: { userId: session.user.id },
    include: {
      wine: {
        include: {
          criticScores: { orderBy: { score: "desc" }, take: 3 },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(entries)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const parsed = addSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data", details: parsed.error.flatten() }, { status: 400 })
  }

  const data = parsed.data

  try {
    let wineId = data.wineId

    // Create wine if it doesn't exist
    if (!wineId && data.wine) {
      const existingWine = data.wine.lwinId
        ? await prisma.wine.findUnique({ where: { lwinId: data.wine.lwinId } })
        : null

      if (existingWine) {
        wineId = existingWine.id
      } else {
        const created = await prisma.wine.create({
          data: {
            name: data.wine.name,
            producer: data.wine.producer,
            vintage: data.wine.vintage,
            region: data.wine.region,
            country: data.wine.country,
            varietal: data.wine.varietal,
            type: data.wine.type ?? "RED",
            lwinId: data.wine.lwinId,
          },
        })
        wineId = created.id

        if (data.wine.criticScores?.length) {
          await Promise.all(
            data.wine.criticScores.map((s) =>
              prisma.criticScore.upsert({
                where: { wineId_source: { wineId: created.id, source: s.source } },
                create: { wineId: created.id, source: s.source, score: s.score, reviewer: s.reviewer },
                update: { score: s.score, reviewer: s.reviewer },
              })
            )
          )
        }
      }
    }

    if (!wineId) {
      return NextResponse.json({ error: "No wine specified" }, { status: 400 })
    }

    const entry = await prisma.cellarEntry.create({
      data: {
        userId: session.user.id,
        wineId,
        quantity: data.quantity,
        bottleSize: data.bottleSize,
        location: data.location,
        bin: data.bin,
        purchasePrice: data.purchasePrice,
        purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : null,
        purchasedFrom: data.purchasedFrom,
        drinkFrom: data.drinkFrom,
        drinkUntil: data.drinkUntil,
        notes: data.notes,
      },
      include: { wine: { include: { criticScores: true } } },
    })

    return NextResponse.json(entry, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
