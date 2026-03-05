"use client"

import { useState } from "react"
import { Nav } from "@/components/nav"
import { ScorePill } from "@/components/score-display"
import { WINE_TYPE_LABELS, WineType } from "@/lib/utils"
import { useSession } from "next-auth/react"
import Link from "next/link"

interface WineResult {
  id: string
  name: string
  producer: string
  vintage?: number
  region?: string
  country?: string
  varietal?: string
  type?: string
  source: "db" | "api"
  criticScores?: { source: string; score: number }[]
  avgPrice?: number
}

interface AddToCellarForm {
  quantity: number
  location: string
  purchasePrice: string
  drinkFrom: string
  drinkUntil: string
  notes: string
}

const DEFAULT_FORM: AddToCellarForm = {
  quantity: 1,
  location: "",
  purchasePrice: "",
  drinkFrom: "",
  drinkUntil: "",
  notes: "",
}

export default function WineSearchPage() {
  const { data: session } = useSession()
  const [query, setQuery] = useState("")
  const [vintage, setVintage] = useState("")
  const [results, setResults] = useState<WineResult[]>([])
  const [searching, setSearching] = useState(false)
  const [searched, setSearched] = useState(false)

  const [addingWine, setAddingWine] = useState<WineResult | null>(null)
  const [form, setForm] = useState<AddToCellarForm>(DEFAULT_FORM)
  const [adding, setAdding] = useState(false)
  const [addSuccess, setAddSuccess] = useState("")

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setSearching(true)
    setSearched(false)

    const params = new URLSearchParams({ q: query })
    if (vintage) params.set("vintage", vintage)

    const res = await fetch(`/api/wines/search?${params}`)
    if (res.ok) {
      const data = await res.json()
      setResults(data.results)
    }
    setSearching(false)
    setSearched(true)
  }

  async function handleAddToCellar(e: React.FormEvent) {
    e.preventDefault()
    if (!addingWine) return
    setAdding(true)

    const payload = {
      wine: {
        name: addingWine.name,
        producer: addingWine.producer,
        vintage: addingWine.vintage,
        region: addingWine.region,
        country: addingWine.country,
        varietal: addingWine.varietal,
        type: addingWine.type ?? "RED",
        lwinId: addingWine.source === "api" ? addingWine.id : undefined,
        criticScores: addingWine.criticScores,
      },
      wineId: addingWine.source === "db" ? addingWine.id : undefined,
      quantity: form.quantity,
      location: form.location || undefined,
      purchasePrice: form.purchasePrice ? Number(form.purchasePrice) : undefined,
      drinkFrom: form.drinkFrom ? Number(form.drinkFrom) : undefined,
      drinkUntil: form.drinkUntil ? Number(form.drinkUntil) : undefined,
      notes: form.notes || undefined,
    }

    const res = await fetch("/api/cellar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    setAdding(false)
    if (res.ok) {
      setAddSuccess(`${addingWine.name} added to your cellar!`)
      setAddingWine(null)
      setForm(DEFAULT_FORM)
      setTimeout(() => setAddSuccess(""), 3000)
    }
  }

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <Nav userName={session?.user?.name} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Discover Wines</h1>

        {addSuccess && (
          <div className="mb-4 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm font-medium">
            ✓ {addSuccess}
          </div>
        )}

        <form onSubmit={handleSearch} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm mb-6">
          <div className="flex gap-3 flex-wrap">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by wine name, producer, region..."
              className="flex-1 min-w-48 px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-wine-500"
              required
            />
            <input
              type="number"
              value={vintage}
              onChange={(e) => setVintage(e.target.value)}
              placeholder="Vintage (optional)"
              min={1900}
              max={new Date().getFullYear()}
              className="w-36 px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-wine-500"
            />
            <button
              type="submit"
              disabled={searching}
              className="px-6 py-2.5 bg-wine-700 text-white text-sm font-medium rounded-xl hover:bg-wine-800 transition-colors disabled:opacity-50"
            >
              {searching ? "Searching..." : "Search"}
            </button>
          </div>
        </form>

        {searching && (
          <div className="text-center py-12 text-gray-400">Searching wines...</div>
        )}

        {searched && !searching && results.length === 0 && (
          <div className="text-center py-12">
            <div className="text-3xl mb-3">🔍</div>
            <p className="text-gray-500">No wines found for &quot;{query}&quot;</p>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-3">
            {results.map((wine) => {
              const topScore = wine.criticScores?.sort((a, b) => b.score - a.score)[0]
              return (
                <div
                  key={`${wine.source}-${wine.id}`}
                  className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-wine-100 rounded-xl flex items-center justify-center text-2xl">
                      🍷
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {wine.source === "db" ? (
                              <Link href={`/wines/${wine.id}`} className="hover:text-wine-700">
                                {wine.name}
                              </Link>
                            ) : wine.name}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {wine.producer}
                            {wine.vintage && ` · ${wine.vintage}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {topScore && <ScorePill score={topScore.score} source={topScore.source} />}
                          <button
                            onClick={() => { setAddingWine(wine); setForm(DEFAULT_FORM) }}
                            className="px-3 py-1.5 text-xs font-medium bg-wine-700 text-white rounded-lg hover:bg-wine-800 transition-colors"
                          >
                            + Cellar
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        {wine.type && (
                          <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                            {WINE_TYPE_LABELS[wine.type as WineType] ?? wine.type}
                          </span>
                        )}
                        {wine.region && <span className="text-xs text-gray-500">{wine.region}</span>}
                        {wine.country && wine.country !== wine.region && (
                          <span className="text-xs text-gray-500">{wine.country}</span>
                        )}
                        {wine.varietal && <span className="text-xs text-gray-500">{wine.varietal}</span>}
                      </div>

                      {wine.criticScores && wine.criticScores.length > 0 && (
                        <div className="flex items-center gap-2 mt-3 flex-wrap">
                          {wine.criticScores.slice(0, 4).map((s) => (
                            <span
                              key={s.source}
                              className="text-xs text-gray-500 bg-gray-50 border border-gray-100 px-2 py-1 rounded-lg"
                            >
                              {s.source.replace("Robert Parker / ", "RP / ")}: <strong>{s.score}</strong>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Add to Cellar Modal */}
        {addingWine && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
              <h2 className="font-bold text-gray-900 text-lg mb-1">Add to Cellar</h2>
              <p className="text-sm text-gray-500 mb-5">
                {addingWine.name} {addingWine.vintage && `· ${addingWine.vintage}`}
              </p>

              <form onSubmit={handleAddToCellar} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Quantity *</label>
                    <input
                      type="number"
                      min={1}
                      value={form.quantity}
                      onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-wine-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Purchase Price ($)</label>
                    <input
                      type="number"
                      min={0}
                      step={0.01}
                      value={form.purchasePrice}
                      onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
                      placeholder="0.00"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-wine-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Location / Bin</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Rack A, Row 3"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-wine-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Drink From (year)</label>
                    <input
                      type="number"
                      value={form.drinkFrom}
                      onChange={(e) => setForm({ ...form, drinkFrom: e.target.value })}
                      placeholder={String(new Date().getFullYear())}
                      min={2000}
                      max={2100}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-wine-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Drink Until (year)</label>
                    <input
                      type="number"
                      value={form.drinkUntil}
                      onChange={(e) => setForm({ ...form, drinkUntil: e.target.value })}
                      placeholder={String(new Date().getFullYear() + 5)}
                      min={2000}
                      max={2100}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-wine-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Notes</label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Any notes about this wine..."
                    rows={2}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-wine-500 resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setAddingWine(null)}
                    className="flex-1 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={adding}
                    className="flex-1 px-4 py-2 text-sm font-medium bg-wine-700 text-white rounded-xl hover:bg-wine-800 transition-colors disabled:opacity-50"
                  >
                    {adding ? "Adding..." : "Add to Cellar"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
