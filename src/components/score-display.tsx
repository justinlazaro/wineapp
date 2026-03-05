import { scoreBg, scoreLabel } from "@/lib/utils"

interface Score {
  source: string
  score: number
  reviewer?: string | null
  note?: string | null
  reviewDate?: string | null
}

interface ScoreDisplayProps {
  scores: Score[]
  communityScore?: number | null
  reviewCount?: number
}

export function ScoreDisplay({ scores, communityScore, reviewCount }: ScoreDisplayProps) {
  if (scores.length === 0 && !communityScore) {
    return <p className="text-sm text-gray-400 italic">No scores yet</p>
  }

  return (
    <div className="space-y-3">
      {scores.map((s) => (
        <div key={s.source} className="flex items-start gap-3">
          <div
            className={`flex-shrink-0 w-14 h-14 rounded-xl border-2 flex items-center justify-center font-bold text-xl ${scoreBg(s.score)}`}
          >
            {s.score}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-gray-900">{s.source}</span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${scoreBg(s.score)}`}>
                {scoreLabel(s.score)}
              </span>
            </div>
            {s.reviewer && <p className="text-xs text-gray-500 mt-0.5">{s.reviewer}</p>}
            {s.reviewDate && <p className="text-xs text-gray-400">{s.reviewDate}</p>}
            {s.note && <p className="text-xs text-gray-600 mt-1 line-clamp-2">{s.note}</p>}
          </div>
        </div>
      ))}

      {communityScore != null && (
        <div className="flex items-start gap-3 pt-2 border-t border-gray-100">
          <div
            className={`flex-shrink-0 w-14 h-14 rounded-xl border-2 flex items-center justify-center font-bold text-xl ${scoreBg(communityScore)}`}
          >
            {communityScore}
          </div>
          <div>
            <span className="text-sm font-semibold text-gray-900">Community Score</span>
            {reviewCount != null && (
              <p className="text-xs text-gray-500">{reviewCount} {reviewCount === 1 ? "review" : "reviews"}</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export function ScorePill({ score, source }: { score: number; source?: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`text-sm font-bold px-2 py-0.5 rounded-lg border ${scoreBg(score)}`}>{score}</span>
      {source && <span className="text-xs text-gray-500 truncate">{source}</span>}
    </div>
  )
}
