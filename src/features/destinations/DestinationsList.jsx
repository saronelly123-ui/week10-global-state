
import { MapPin, Wallet, Search } from "lucide-react"
import { useSearchParams } from "react-router-dom"

import { useDestinations } from "./useDestinations"
import { usePreferences } from "../../hooks/usePreferences"

function DestinationsList() {
  const { theme, formatCurrency } = usePreferences()
  const dark = theme === "dark"

  const [searchParams, setSearchParams] = useSearchParams()

  const searchQuery = searchParams.get("q") || ""
  const selectedCategory = searchParams.get("category") || ""

  const {
    data: destinations = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useDestinations()

  function updateFilter(key, value) {
    const nextParams = new URLSearchParams(searchParams)

    if (value) {
      nextParams.set(key, value)
    } else {
      nextParams.delete(key)
    }

    setSearchParams(nextParams, {
      replace: key === "q",
    })
  }

  const categories = [
    ...new Set(
      destinations.map((destination) => destination.category)
    ),
  ]

  const filteredDestinations = destinations.filter((destination) => {
    const matchesSearch = [
      destination.name,
      destination.region,
      destination.description,
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchQuery.toLowerCase())

    const matchesCategory =
      !selectedCategory ||
      destination.category === selectedCategory

    return matchesSearch && matchesCategory
  })

  if (isLoading) {
    return (
      <div
        className={`rounded-xl p-6 ${
          dark
            ? "bg-slate-800 text-white"
            : "bg-white text-slate-900"
        }`}
      >
        Loading destinations...
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-300 bg-red-50 p-6 text-red-700">
        <p className="font-semibold">
          Could not load destinations
        </p>

        <p className="mt-2 text-sm">
          {error.message}
        </p>

        <button
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-white"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <div>
      {/* Search and category filters */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <div
          className={`flex items-center gap-3 rounded-xl border px-4 ${
            dark
              ? "border-slate-700 bg-slate-800"
              : "border-slate-200 bg-white"
          }`}
        >
          <Search size={19} className="text-slate-400" />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) =>
              updateFilter("q", event.target.value)
            }
            placeholder="Search destinations..."
            className={`w-full bg-transparent py-3 outline-none ${
              dark
                ? "text-white placeholder:text-slate-400"
                : "text-slate-900 placeholder:text-slate-400"
            }`}
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(event) =>
            updateFilter("category", event.target.value)
          }
          className={`rounded-xl border px-4 py-3 outline-none ${
            dark
              ? "border-slate-700 bg-slate-800 text-white"
              : "border-slate-200 bg-white text-slate-900"
          }`}
        >
          <option value="">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* Results count */}
      <p
        className={`mb-4 text-sm ${
          dark ? "text-slate-400" : "text-slate-500"
        }`}
      >
        Showing {filteredDestinations.length} of{" "}
        {destinations.length} destinations
      </p>

      {/* Destination cards */}
      {filteredDestinations.length === 0 ? (
        <div
          className={`rounded-xl p-8 text-center ${
            dark
              ? "bg-slate-800 text-white"
              : "bg-white text-slate-900"
          }`}
        >
          <h3 className="font-semibold">
            No destinations found
          </h3>

          <p
            className={`mt-2 text-sm ${
              dark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Try another search or category.
          </p>

          <button
            onClick={() => setSearchParams({})}
            className="mt-4 rounded-lg bg-cyan-600 px-4 py-2 text-white"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDestinations.map((destination) => (
            <article
              key={destination.id}
              className={`rounded-2xl border p-5 shadow-sm transition-colors duration-300 ${
                dark
                  ? "border-slate-700 bg-slate-800 text-white"
                  : "border-slate-200 bg-white text-slate-900"
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    dark
                      ? "bg-cyan-950 text-cyan-300"
                      : "bg-cyan-100 text-cyan-800"
                  }`}
                >
                  {destination.category}
                </span>

                <MapPin size={18} className="text-cyan-500" />
              </div>

              <h3 className="text-lg font-bold">
                {destination.name}
              </h3>

              <p
                className={`mt-1 text-sm ${
                  dark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {destination.region}
              </p>

              <p
                className={`mt-3 text-sm leading-6 ${
                  dark ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {destination.description}
              </p>

              <div
                className={`mt-4 flex items-center gap-2 border-t pt-4 text-sm font-semibold ${
                  dark
                    ? "border-slate-700 text-slate-200"
                    : "border-slate-100 text-slate-700"
                }`}
              >
                <Wallet size={16} />
                Estimated cost:{" "}
                {formatCurrency(destination.estimatedCost)}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default DestinationsList
