"use client"

import { useState } from "react"

interface ReviewFormProps {
  wineId: string
  existingReview?: { score?: number | null; tastingNote?: string }
}

export default function ReviewForm({ wineId, existingReview }: ReviewFormProps) {
  const [score, setScore] = useState<string>(String(existingReview?.score ?? ""))
  const [tastingNote, setTastingNote] = useState(existingReview?.tastingNote ?? "")
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        wineId,
        score: score ? Number(score) : undefined,
        tastingNote: tastingNote || undefined,
      }),
    })

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
      <h2 className="font-bold text-gray-900 text-lg mb-4">
        {existingReview ? "Edit Your Review" : "Write a Review"}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">
            Your Score (50–100)
          </label>
          <input
            type="number"
            min={50}
            max={100}
            value={score}
            onChange={(e) => setScore(e.target.value)}
            placeholder="e.g. 93"
            className="w-28 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-wine-500"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">Tasting Note</label>
          <textarea
            value={tastingNote}
            onChange={(e) => setTastingNote(e.target.value)}
            placeholder="Describe the aromas, palate, finish..."
            rows={4}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-wine-500 resize-none"
          />
        </div>
        <button
          type="submit"
          disabled={saving || (!score && !tastingNote)}
          className="px-5 py-2 text-sm font-medium bg-wine-700 text-white rounded-xl hover:bg-wine-800 transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : saved ? "Saved ✓" : existingReview ? "Update Review" : "Post Review"}
        </button>
      </form>
    </div>
  )
}
