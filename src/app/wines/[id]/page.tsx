import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { Nav } from "@/components/nav"
import { ScoreDisplay } from "@/components/score-display"
import { Badge } from "@/components/ui/badge"
import { drinkWindowStatus, formatCurrency, WINE_TYPE_LABELS, WineType } from "@/lib/utils"
import { notFound } from "next/navigation"
import Link from "next/link"
import ReviewForm from "./review-form"

export default async function WineDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()

  const wine = await prisma.wine.findUnique({
    where: { id },
    include: {
      criticScores: { orderBy: { score: "desc" } },
      userReviews: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  })

  if (!wine) notFound()

  const userEntry = session?.user?.id
    ? await prisma.cellarEntry.findFirst({
        where: { userId: session.user.id, wineId: id },
      })
    : null

  const userReview = session?.user?.id
    ? wine.userReviews.find((r) => r.userId === session.user?.id)
    : null

  const reviews = wine.userReviews.filter((r) => r.score != null)
  const communityScore =
    reviews.length > 0
      ? Math.round(reviews.reduce((acc, r) => acc + r.score!, 0) / reviews.length)
      : null

  const status = drinkWindowStatus(userEntry?.drinkFrom, userEntry?.drinkUntil)

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <Nav userName={session?.user?.name} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/cellar" className="text-sm text-gray-500 hover:text-gray-900 mb-6 inline-flex items-center gap-1">
          ← My Cellar
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">
          {/* Left: Wine Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <div className="flex items-start gap-5">
                <div className="flex-shrink-0 w-20 h-20 bg-gradient-to-br from-wine-100 to-wine-200 rounded-2xl flex items-center justify-center text-4xl shadow-sm">
                  🍷
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900">{wine.name}</h1>
                      <p className="text-gray-600 mt-1">{wine.producer}</p>
                    </div>
                    {wine.vintage && (
                      <span className="text-2xl font-bold text-wine-700">{wine.vintage}</span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 mt-4">
                    <Badge variant="wine">
                      {WINE_TYPE_LABELS[wine.type as WineType] ?? wine.type}
                    </Badge>
                    {wine.region && <Badge>{wine.region}</Badge>}
                    {wine.country && <Badge>{wine.country}</Badge>}
                    {wine.varietal && <Badge variant="blue">{wine.varietal}</Badge>}
                  </div>
                </div>
              </div>

              {wine.description && (
                <p className="text-gray-600 text-sm mt-5 leading-relaxed">{wine.description}</p>
              )}
            </div>

            {/* Scores */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h2 className="font-bold text-gray-900 text-lg mb-5">Critic Scores</h2>
              <ScoreDisplay
                scores={wine.criticScores}
                communityScore={communityScore}
                reviewCount={reviews.length}
              />
            </div>

            {/* Community Tasting Notes */}
            {wine.userReviews.filter((r) => r.tastingNote).length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <h2 className="font-bold text-gray-900 text-lg mb-5">Tasting Notes</h2>
                <div className="space-y-4">
                  {wine.userReviews
                    .filter((r) => r.tastingNote)
                    .map((r) => (
                      <div key={r.id} className="border-l-2 border-wine-200 pl-4">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-gray-700">{r.user.name ?? "Anonymous"}</span>
                          {r.score && (
                            <span className="text-xs font-bold text-wine-700 bg-wine-50 px-1.5 py-0.5 rounded">
                              {r.score}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{r.tastingNote}</p>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Write Review */}
            {session?.user && (
              <ReviewForm
                wineId={id}
                existingReview={
                  userReview
                    ? { score: userReview.score, tastingNote: userReview.tastingNote ?? undefined }
                    : undefined
                }
              />
            )}
          </div>

          {/* Right: Cellar Info */}
          <div className="space-y-4">
            {userEntry ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">In Your Cellar</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Quantity</span>
                    <span className="font-medium">{userEntry.quantity} bottles</span>
                  </div>
                  {userEntry.location && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Location</span>
                      <span className="font-medium">{userEntry.location}</span>
                    </div>
                  )}
                  {userEntry.purchasePrice && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Paid</span>
                      <span className="font-medium">{formatCurrency(userEntry.purchasePrice)}</span>
                    </div>
                  )}
                  {(userEntry.drinkFrom || userEntry.drinkUntil) && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Drink window</span>
                      <span className="font-medium">
                        {userEntry.drinkFrom ?? "—"} – {userEntry.drinkUntil ?? "—"}
                      </span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-gray-100">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${status.bg} ${status.color}`}>
                      {status.label}
                    </span>
                  </div>
                  {userEntry.notes && (
                    <p className="text-gray-500 text-xs pt-1">{userEntry.notes}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-5 text-center">
                <p className="text-sm text-gray-500 mb-3">Not in your cellar</p>
                <Link
                  href={`/wines/search?q=${encodeURIComponent(wine.producer + " " + wine.name)}`}
                  className="px-4 py-2 text-sm font-medium bg-wine-700 text-white rounded-xl hover:bg-wine-800 transition-colors"
                >
                  + Add to Cellar
                </Link>
              </div>
            )}

            {/* Wine Details */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3">Details</h3>
              <dl className="space-y-2 text-sm">
                {wine.appellation && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Appellation</dt>
                    <dd className="font-medium">{wine.appellation}</dd>
                  </div>
                )}
                {wine.varietal && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Grape(s)</dt>
                    <dd className="font-medium">{wine.varietal}</dd>
                  </div>
                )}
                {wine.country && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Country</dt>
                    <dd className="font-medium">{wine.country}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
