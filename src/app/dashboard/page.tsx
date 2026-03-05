import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { Nav } from "@/components/nav"
import Link from "next/link"
import { drinkWindowStatus, formatCurrency, scoreBg } from "@/lib/utils"

export default async function DashboardPage() {
  const session = await auth()
  const userId = session!.user!.id!

  const [entries, totalBottles, totalValue] = await Promise.all([
    prisma.cellarEntry.findMany({
      where: { userId },
      include: {
        wine: { include: { criticScores: { orderBy: { score: "desc" }, take: 1 } } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.cellarEntry.aggregate({ where: { userId }, _sum: { quantity: true } }),
    prisma.cellarEntry.aggregate({ where: { userId }, _sum: { purchasePrice: true } }),
  ])

  const currentYear = new Date().getFullYear()
  const readyToDrink = await prisma.cellarEntry.count({
    where: {
      userId,
      quantity: { gt: 0 },
      drinkFrom: { lte: currentYear },
      drinkUntil: { gte: currentYear },
    },
  })

  const stats = [
    { label: "Total Bottles", value: totalBottles._sum.quantity ?? 0, icon: "🍾", color: "bg-wine-50 text-wine-700" },
    { label: "Ready to Drink", value: readyToDrink, icon: "✅", color: "bg-emerald-50 text-emerald-700" },
    {
      label: "Cellar Value",
      value: formatCurrency(totalValue._sum.purchasePrice ?? 0),
      icon: "💰",
      color: "bg-amber-50 text-amber-700",
    },
    { label: "Unique Wines", value: entries.length, icon: "📊", color: "bg-blue-50 text-blue-700" },
  ]

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <Nav userName={session?.user?.name} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back{session?.user?.name ? `, ${session.user.name.split(" ")[0]}` : ""}
            </h1>
            <p className="text-gray-500 text-sm mt-1">Here&apos;s what&apos;s in your cellar</p>
          </div>
          <Link
            href="/wines/search"
            className="px-4 py-2 bg-wine-700 text-white text-sm font-medium rounded-lg hover:bg-wine-800 transition-colors"
          >
            + Add Wine
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className={`inline-flex p-2 rounded-xl text-xl mb-3 ${s.color}`}>{s.icon}</div>
              <div className="text-2xl font-bold text-gray-900">{s.value}</div>
              <div className="text-sm text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {entries.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
            <div className="text-5xl mb-4">🍷</div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cellar is empty</h2>
            <p className="text-gray-500 mb-6">Start by searching for a wine to add to your collection.</p>
            <Link
              href="/wines/search"
              className="px-6 py-3 bg-wine-700 text-white font-medium rounded-xl hover:bg-wine-800 transition-colors"
            >
              Search for Wines
            </Link>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Recent Additions</h2>
              <Link href="/cellar" className="text-sm text-wine-700 hover:underline font-medium">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {entries.map((entry) => {
                const topScore = entry.wine.criticScores[0]
                const status = drinkWindowStatus(entry.drinkFrom, entry.drinkUntil)
                return (
                  <Link
                    key={entry.id}
                    href={`/wines/${entry.wine.id}`}
                    className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow flex gap-4"
                  >
                    <div className="flex-shrink-0 w-12 h-12 bg-wine-100 rounded-xl flex items-center justify-center text-2xl">
                      🍷
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 truncate">{entry.wine.name}</p>
                          <p className="text-sm text-gray-500 truncate">{entry.wine.producer}</p>
                        </div>
                        {topScore && (
                          <span className={`flex-shrink-0 text-sm font-bold px-2 py-1 rounded-lg border ${scoreBg(topScore.score)}`}>
                            {topScore.score}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        {entry.wine.vintage && (
                          <span className="text-xs text-gray-500">{entry.wine.vintage}</span>
                        )}
                        <span className={`text-xs px-2 py-0.5 rounded-full ${status.bg} ${status.color}`}>
                          {status.label}
                        </span>
                        <span className="text-xs text-gray-500">×{entry.quantity}</span>
                        {entry.purchasePrice && (
                          <span className="text-xs text-gray-500">{formatCurrency(entry.purchasePrice)}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
