
import AuthPanel from "./components/AuthPanel"
import PreferencesPanel from "./components/PreferencesPanel"

import DestinationsList from "./features/destinations/DestinationsList"
import ItineraryPanel from "./features/itinerary/ItineraryPanel"
import BudgetDashboard from "./features/budget/BudgetDashboard"
import CheckoutPanel from "./features/booking/CheckoutPanel"

import { usePreferences } from "./hooks/usePreferences"

function App() {
  const { theme } = usePreferences()
  const dark = theme === "dark"

  return (
    <main
      className={`min-h-screen px-4 py-8 transition-colors duration-300 ${
        dark
          ? "bg-slate-950 text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-600">
            Rwanda Explorer
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Plan Your Rwanda Trip
          </h1>

          <p className={`mt-2 ${
            dark ? "text-slate-300" : "text-slate-600"
          }`}>
            Discover destinations, organize activities and manage your trip.
          </p>
        </header>

        {/* Account */}
        <section className={`mb-8 rounded-2xl p-6 shadow-sm ${
          dark ? "bg-slate-800" : "bg-white"
        }`}>
          <h2 className="mb-4 text-xl font-semibold">
            Your Account
          </h2>

          <AuthPanel />
        </section>

        {/* Preferences */}
        <section className="mb-8">
          <PreferencesPanel />
        </section>

        {/* Destinations */}
        <section className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">
            Explore Rwanda Destinations
          </h2>

          <DestinationsList />
        </section>

        {/* Itinerary */}
        <section className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">
            My Travel Itinerary
          </h2>

          <ItineraryPanel />
        </section>

        {/* Budget */}
        <section className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">
            Trip Budget
          </h2>

          <BudgetDashboard />
        </section>

        {/* Checkout */}
        <section className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">
            Checkout & Booking
          </h2>

          <CheckoutPanel />
        </section>

        {/* Footer */}
        <footer className={`mt-10 border-t pt-5 text-center text-sm ${
          dark
            ? "border-slate-700 text-slate-400"
            : "border-slate-200 text-slate-500"
        }`}>
          Rwanda Explorer Trips · State Management Project
        </footer>

      </div>
    </main>
  )
}

export default App
