import Link from "next/link"

const features = [
  {
    icon: "🍾",
    title: "Cellar Management",
    description: "Track every bottle — location, quantity, purchase price, and drink windows.",
  },
  {
    icon: "📊",
    title: "Aggregated Critic Scores",
    description: "Wine Spectator, Robert Parker, James Suckling, and more — all in one place.",
  },
  {
    icon: "✍️",
    title: "Your Own Reviews",
    description: "Log tasting notes and personal scores alongside professional critic ratings.",
  },
  {
    icon: "📅",
    title: "Drink Window Tracking",
    description: "Know exactly which bottles are ready to open and which to keep aging.",
  },
  {
    icon: "💰",
    title: "Portfolio Value",
    description: "Track purchase prices and monitor your cellar's estimated worth.",
  },
  {
    icon: "🔍",
    title: "Wine Discovery",
    description: "Search and explore wines with scores from multiple publications instantly.",
  },
]

const publications = [
  "Wine Spectator",
  "Robert Parker / Wine Advocate",
  "James Suckling",
  "Jeb Dunnuck",
  "Antonio Galloni / Vinous",
  "Decanter",
]

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div
        className="relative min-h-[70vh] flex items-center justify-center text-white"
        style={{ background: "linear-gradient(135deg, #722F37 0%, #1a1a2e 100%)" }}
      >
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <div className="text-6xl mb-6">🍷</div>
          <h1 className="text-5xl sm:text-6xl font-bold mb-6 leading-tight">
            Wine Tracker
          </h1>
          <p className="text-xl sm:text-2xl text-white/80 mb-4 max-w-2xl mx-auto">
            Your personal cellar — with scores from every major critic.
          </p>
          <p className="text-white/60 mb-10 max-w-xl mx-auto">
            Track your collection, discover new wines, and see ratings from Wine Spectator, Robert Parker, James Suckling, and more — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="px-8 py-4 bg-white text-wine-700 font-semibold rounded-xl hover:bg-white/90 transition-colors text-lg"
            >
              Get Started Free
            </Link>
            <Link
              href="/login"
              className="px-8 py-4 border-2 border-white/40 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors text-lg"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>

      {/* Publication logos strip */}
      <div className="bg-white border-y border-gray-100 py-6">
        <div className="max-w-5xl mx-auto px-6">
          <p className="text-center text-xs font-medium text-gray-400 uppercase tracking-widest mb-4">
            Scores from
          </p>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
            {publications.map((pub) => (
              <span key={pub} className="text-sm font-medium text-gray-500">
                {pub}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
          Everything you need to manage your cellar
        </h2>
        <p className="text-center text-gray-500 mb-14 max-w-2xl mx-auto">
          Built for wine lovers who take their collection seriously.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 text-lg mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="bg-wine-700 text-white py-20">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">Start tracking your cellar today</h2>
          <p className="text-white/70 mb-8">Free to use. No credit card required.</p>
          <Link
            href="/register"
            className="inline-block px-10 py-4 bg-white text-wine-700 font-bold rounded-xl hover:bg-white/90 transition-colors text-lg"
          >
            Create Free Account
          </Link>
        </div>
      </div>
    </div>
  )
}
