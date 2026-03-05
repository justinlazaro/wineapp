export interface WineSearcherResult {
  id: string
  name: string
  producer: string
  vintage?: number
  region?: string
  country?: string
  varietal?: string
  type?: string
  imageUrl?: string
  criticScores?: CriticScoreResult[]
  avgPrice?: number
}

export interface CriticScoreResult {
  source: string
  score: number
  reviewer?: string
  note?: string
  reviewDate?: string
}

const BASE_URL = "https://www.wine-searcher.com/api/json/v1"

export async function searchWines(query: string, vintage?: string): Promise<WineSearcherResult[]> {
  const apiKey = process.env.WINE_SEARCHER_API_KEY
  if (!apiKey) {
    return getMockSearchResults(query)
  }

  try {
    const params = new URLSearchParams({ name: query })
    if (vintage) params.set("vintage", vintage)

    const res = await fetch(`${BASE_URL}/${apiKey}/wine?${params}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    })

    if (!res.ok) throw new Error(`Wine-Searcher API error: ${res.status}`)
    const data = await res.json()
    return parseWineSearcherResponse(data)
  } catch {
    console.error("Wine-Searcher API failed, using mock data")
    return getMockSearchResults(query)
  }
}

export async function getWineScores(wineName: string, vintage?: number): Promise<CriticScoreResult[]> {
  const apiKey = process.env.WINE_SEARCHER_API_KEY
  if (!apiKey) {
    return getMockScores(wineName)
  }

  try {
    const params = new URLSearchParams({ name: wineName })
    if (vintage) params.set("vintage", String(vintage))

    const res = await fetch(`${BASE_URL}/${apiKey}/wine?${params}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    })

    if (!res.ok) throw new Error(`Wine-Searcher API error: ${res.status}`)
    const data = await res.json()
    return parseScores(data)
  } catch {
    return getMockScores(wineName)
  }
}

function parseWineSearcherResponse(data: Record<string, unknown>): WineSearcherResult[] {
  // Parse Wine-Searcher JSON response structure
  // Adapt this based on actual API response format
  const wines = (data.Wine as Record<string, unknown>[] | undefined) ?? []
  return wines.map((w: Record<string, unknown>, i: number) => ({
    id: String(w.WineId ?? i),
    name: String(w.WineName ?? "Unknown"),
    producer: String(w.Producer ?? "Unknown"),
    vintage: w.Vintage ? Number(w.Vintage) : undefined,
    region: String(w.Region ?? ""),
    country: String(w.Country ?? ""),
    varietal: String(w.Grape ?? ""),
    criticScores: parseScores(w),
    avgPrice: w.Price ? Number(w.Price) : undefined,
  }))
}

function parseScores(data: Record<string, unknown>): CriticScoreResult[] {
  const scores: CriticScoreResult[] = []
  const scoreMap: Record<string, string> = {
    WineSpectatorScore: "Wine Spectator",
    WineAdvocateScore: "Robert Parker / Wine Advocate",
    JamesSucklingScore: "James Suckling",
    JebDunnuckScore: "Jeb Dunnuck",
    VinousScore: "Antonio Galloni / Vinous",
    DecanterScore: "Decanter",
    CTScore: "CellarTracker Community",
  }

  for (const [key, source] of Object.entries(scoreMap)) {
    const score = data[key]
    if (score && Number(score) > 0) {
      scores.push({ source, score: Number(score) })
    }
  }
  return scores
}

// Mock data for development without API key
function getMockSearchResults(query: string): WineSearcherResult[] {
  const q = query.toLowerCase()
  return MOCK_WINES.filter(
    (w) =>
      w.name.toLowerCase().includes(q) ||
      w.producer.toLowerCase().includes(q) ||
      w.region?.toLowerCase().includes(q) ||
      w.varietal?.toLowerCase().includes(q)
  )
}

function getMockScores(wineName: string): CriticScoreResult[] {
  const wine = MOCK_WINES.find((w) => w.name.toLowerCase().includes(wineName.toLowerCase()))
  return wine?.criticScores ?? []
}

const MOCK_WINES: WineSearcherResult[] = [
  {
    id: "mock-1",
    name: "Opus One",
    producer: "Opus One Winery",
    vintage: 2019,
    region: "Napa Valley",
    country: "USA",
    varietal: "Cabernet Sauvignon Blend",
    type: "RED",
    criticScores: [
      { source: "Wine Spectator", score: 97, reviewer: "James Laube" },
      { source: "Robert Parker / Wine Advocate", score: 96, reviewer: "Robert Parker" },
      { source: "James Suckling", score: 98 },
      { source: "Antonio Galloni / Vinous", score: 96 },
    ],
    avgPrice: 420,
  },
  {
    id: "mock-2",
    name: "Screaming Eagle Cabernet Sauvignon",
    producer: "Screaming Eagle",
    vintage: 2018,
    region: "Oakville, Napa Valley",
    country: "USA",
    varietal: "Cabernet Sauvignon",
    type: "RED",
    criticScores: [
      { source: "Wine Spectator", score: 100 },
      { source: "Robert Parker / Wine Advocate", score: 100 },
      { source: "James Suckling", score: 100 },
    ],
    avgPrice: 3500,
  },
  {
    id: "mock-3",
    name: "Château Margaux",
    producer: "Château Margaux",
    vintage: 2015,
    region: "Margaux, Bordeaux",
    country: "France",
    varietal: "Cabernet Sauvignon Blend",
    type: "RED",
    criticScores: [
      { source: "Wine Spectator", score: 100 },
      { source: "Robert Parker / Wine Advocate", score: 99 },
      { source: "James Suckling", score: 100 },
      { source: "Decanter", score: 100 },
    ],
    avgPrice: 1200,
  },
  {
    id: "mock-4",
    name: "Domaine de la Romanée-Conti Romanée-Conti Grand Cru",
    producer: "Domaine de la Romanée-Conti",
    vintage: 2017,
    region: "Côte de Nuits, Burgundy",
    country: "France",
    varietal: "Pinot Noir",
    type: "RED",
    criticScores: [
      { source: "Wine Spectator", score: 100 },
      { source: "Antonio Galloni / Vinous", score: 100 },
      { source: "Decanter", score: 100 },
    ],
    avgPrice: 22000,
  },
  {
    id: "mock-5",
    name: "Sassicaia",
    producer: "Tenuta San Guido",
    vintage: 2016,
    region: "Bolgheri, Tuscany",
    country: "Italy",
    varietal: "Cabernet Sauvignon",
    type: "RED",
    criticScores: [
      { source: "Wine Spectator", score: 100 },
      { source: "Robert Parker / Wine Advocate", score: 98 },
      { source: "James Suckling", score: 100 },
    ],
    avgPrice: 280,
  },
  {
    id: "mock-6",
    name: "Krug Grande Cuvée",
    producer: "Krug",
    vintage: 2008,
    region: "Champagne",
    country: "France",
    varietal: "Chardonnay Blend",
    type: "SPARKLING",
    criticScores: [
      { source: "Wine Spectator", score: 97 },
      { source: "Decanter", score: 97 },
    ],
    avgPrice: 320,
  },
  {
    id: "mock-7",
    name: "Caymus Special Selection Cabernet Sauvignon",
    producer: "Caymus Vineyards",
    vintage: 2019,
    region: "Napa Valley",
    country: "USA",
    varietal: "Cabernet Sauvignon",
    type: "RED",
    criticScores: [
      { source: "Wine Spectator", score: 96 },
      { source: "James Suckling", score: 95 },
    ],
    avgPrice: 160,
  },
  {
    id: "mock-8",
    name: "Cloudy Bay Sauvignon Blanc",
    producer: "Cloudy Bay",
    vintage: 2022,
    region: "Marlborough",
    country: "New Zealand",
    varietal: "Sauvignon Blanc",
    type: "WHITE",
    criticScores: [
      { source: "Wine Spectator", score: 91 },
      { source: "James Suckling", score: 92 },
    ],
    avgPrice: 28,
  },
  {
    id: "mock-9",
    name: "Penfolds Grange",
    producer: "Penfolds",
    vintage: 2016,
    region: "South Australia",
    country: "Australia",
    varietal: "Shiraz",
    type: "RED",
    criticScores: [
      { source: "Wine Spectator", score: 98 },
      { source: "Robert Parker / Wine Advocate", score: 98 },
      { source: "James Suckling", score: 99 },
    ],
    avgPrice: 800,
  },
  {
    id: "mock-10",
    name: "Stag's Leap Wine Cellars S.L.V. Cabernet Sauvignon",
    producer: "Stag's Leap Wine Cellars",
    vintage: 2018,
    region: "Stags Leap District, Napa Valley",
    country: "USA",
    varietal: "Cabernet Sauvignon",
    type: "RED",
    criticScores: [
      { source: "Wine Spectator", score: 95 },
      { source: "James Suckling", score: 96 },
    ],
    avgPrice: 145,
  },
]
