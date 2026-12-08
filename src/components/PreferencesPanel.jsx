
import { Sun, Moon, Wallet } from "lucide-react"
import { usePreferences } from "../hooks/usePreferences"

function PreferencesPanel() {
  const {
    theme,
    currency,
    toggleTheme,
    changeCurrency,
    formatCurrency,
  } = usePreferences()

  const dark = theme === "dark"

  return (
    <section
      className={`rounded-2xl border p-6 shadow-sm transition-colors duration-300 ${
        dark
          ? "border-slate-700 bg-slate-800 text-white"
          : "border-slate-200 bg-white text-slate-900"
      }`}
    >
      <div className="mb-6 flex items-center gap-3">
        <div className={`rounded-xl p-3 ${
          dark ? "bg-slate-700" : "bg-cyan-50"
        }`}>
          <Wallet className="h-6 w-6 text-cyan-500" />
        </div>

        <div>
          <h2 className="text-xl font-semibold">Preferences</h2>
          <p className={`text-sm ${
            dark ? "text-slate-400" : "text-slate-500"
          }`}>
            Customize your application
          </p>
        </div>
      </div>

      {/* Appearance */}
      <div className={`mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl p-4 ${
        dark ? "bg-slate-700" : "bg-slate-50"
      }`}>
        <div>
          <p className="font-medium">Appearance</p>
          <p className={`text-sm ${
            dark ? "text-slate-300" : "text-slate-500"
          }`}>
            Current theme: {theme}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-white transition hover:bg-cyan-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          {dark ? (
            <>
              <Sun size={18} />
              Light Mode
            </>
          ) : (
            <>
              <Moon size={18} />
              Dark Mode
            </>
          )}
        </button>
      </div>

      {/* Currency */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-medium">Currency</p>
          <p className={`text-sm ${
            dark ? "text-slate-300" : "text-slate-500"
          }`}>
            Current currency: {currency}
          </p>
        </div>

        <select
          value={currency}
          onChange={(event) => changeCurrency(event.target.value)}
          className={`rounded-lg border px-4 py-2 outline-none focus:ring-2 focus:ring-cyan-500 ${
            dark
              ? "border-slate-600 bg-slate-700 text-white"
              : "border-slate-300 bg-white text-slate-900"
          }`}
        >
          <option value="RWF">RWF</option>
          <option value="USD">USD</option>
        </select>
      </div>

      {/* Conversion example */}
      <div className={`rounded-xl p-4 ${
        dark ? "bg-slate-700" : "bg-cyan-50"
      }`}>
        <p className={`text-sm ${
          dark ? "text-slate-300" : "text-slate-600"
        }`}>
          Currency conversion example
        </p>

        <p className="mt-2 text-lg font-bold">
          {formatCurrency(140000)}
        </p>

        <p className={`mt-1 text-xs ${
          dark ? "text-slate-400" : "text-slate-500"
        }`}>
          Demo exchange rate: 1 USD = 1,400 RWF
        </p>
      </div>
    </section>
  )
}

export default PreferencesPanel
