"use client"

import { useEffect, useState, useCallback } from "react"
import { Nav } from "@/components/nav"
import { ScorePill } from "@/components/score-display"
import { drinkWindowStatus, formatCurrency, WINE_TYPE_LABELS } from "@/lib/utils"
import Link from "next/link"
import { useSession } from "next-auth/react"

interface CellarEntry {
  id: string
  quantity: number
  bottleSize: string
  location?: string
  purchasePrice?: number
  drinkFrom?: number
  drinkUntil?: number
  notes?: string
  wine: {
    id: string
    name: string
    producer: string
    vintage?: number
    region?: string
    country?: string
    varietal?: string
    type: string
    criticScores: { source: string; score: number }[]
  }
}

type SortField = "name" | "vintage" | "score" | "price" | "status"

export default function CellarPage() {
  const { data: session } = useSession()
  const [entries, setEntries] = useState<CellarEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("ALL")
  const [sort, setSort] = useState<SortField>("name")
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchCellar = useCallback(async () => {
    const res = await fetch("/api/cellar")
    if (res.ok) {
      const data = await res.json()
      setEntries(data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchCellar()
  }, [fetchCellar])

  async function deleteEntry(id: string) {
    if (!confirm("Remove this entry from your cellar?")) return
    setDeletingId(id)
    const res = await fetch(`/api/cellar/${id}`, { method: "DELETE" })
    if (res.ok) setEntries((e) => e.filter((x) => x.id !== id))
    setDeletingId(null)
  }

  const filtered = entries
    .filter((e) => {
      if (typeFilter !== "ALL" && e.wine.type !== typeFilter) return false
      if (search) {
        const q = search.toLowerCase()
        return (
          e.wine.name.toLowerCase().includes(q) ||
          e.wine.producer.toLowerCase().includes(q) ||
          e.wine.region?.toLowerCase().includes(q) ||
          e.wine.varietal?.toLowerCase().includes(q)
        )
      }
      return true
    })
    .sort((a, b) => {
      if (sort === "vintage") return (b.wine.vintage ?? 0) - (a.wine.vintage ?? 0)
      if (sort === "score") {
        const sa = a.wine.criticScores[0]?.score ?? 0
        const sb = b.wine.criticScores[0]?.score ?? 0
        return sb - sa
      }
      if (sort === "price") return (b.purchasePrice ?? 0) - (a.purchasePrice ?? 0)
      if (sort === "status") {
        const order = { "Drink Now": 0, Hold: 1, "Past Peak": 2, Unknown: 3 }
        const sa = drinkWindowStatus(a.drinkFrom, a.drinkUntil).label as keyof typeof order
        const sb = drinkWindowStatus(b.drinkFrom, b.drinkUntil).label as keyof typeof order
        return (order[sa] ?? 3) - (order[sb] ?? 3)
      }
      return a.wine.name.localeCompare(b.wine.name)
    })

  const totalBottles = entries.reduce((s, e) => s + e.quantity, 0)
  const totalValue = entries.reduce((s, e) => s + (e.purchasePrice ?? 0), 0)

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <Nav userName={session?.user?.name} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Cellar</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {totalBottles} bottles · {formatCurrency(totalValue)} total value
            </p>
          </div>
          <Link
            href="/wines/search"
            className="px-4 py-2 bg-wine-700 text-white text-sm font-medium rounded-lg hover:bg-wine-800 transition-colors"
          >
            + Add Wine
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6 flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search wines..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-48 px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-wine-500"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-wine-500"
          >
            <option value="ALL">All Types</option>
            {Object.entries(WINE_TYPE_LABELS).map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortField)}
            className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-wine-500"
          >
            <option value="name">Sort: Name</option>
            <option value="vintage">Sort: Vintage</option>
            <option value="score">Sort: Score</option>
            <option value="price">Sort: Price</option>
            <option value="status">Sort: Drink Status</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading cellar...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
            <div className="text-4xl mb-3">🍾</div>
            <p className="text-gray-500">
              {entries.length === 0 ? (
                <>Your cellar is empty. <Link href="/wines/search" className="text-wine-700 hover:underline">Add some wines.</Link></>
              ) : "No wines match your filters."}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <th className="px-4 py-3 text-left">Wine</th>
                  <th className="px-4 py-3 text-left hidden md:table-cell">Region</th>
                  <th className="px-4 py-3 text-center">Score</th>
                  <th className="px-4 py-3 text-center hidden sm:table-cell">Drink</th>
                  <th className="px-4 py-3 text-center">Qty</th>
                  <th className="px-4 py-3 text-right hidden lg:table-cell">Price</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((entry) => {
                  const topScore = entry.wine.criticScores[0]
                  const status = drinkWindowStatus(entry.drinkFrom, entry.drinkUntil)
                  return (
                    <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/wines/${entry.wine.id}`} className="hover:text-wine-700">
                          <p className="font-medium text-gray-900 truncate max-w-xs">{entry.wine.name}</p>
                          <p className="text-xs text-gray-500">
                            {entry.wine.producer}
                            {entry.wine.vintage && ` · ${entry.wine.vintage}`}
                          </p>
                        </Link>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-gray-500 text-xs">
                        {entry.wine.region ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {topScore ? (
                          <ScorePill score={topScore.score} />
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center hidden sm:table-cell">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${status.bg} ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-medium">{entry.quantity}</td>
                      <td className="px-4 py-3 text-right hidden lg:table-cell text-gray-500">
                        {formatCurrency(entry.purchasePrice)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => deleteEntry(entry.id)}
                          disabled={deletingId === entry.id}
                          className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors disabled:opacity-40"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
