
import {
  createContext,
  useState,
  useEffect,
} from "react"

export const PreferencesContext = createContext(null)

const EXCHANGE_RATE = 1400

function getSavedTheme() {
  const savedTheme = localStorage.getItem("rwanda-theme")

  return savedTheme === "dark" ? "dark" : "light"
}

function getSavedCurrency() {
  const savedCurrency = localStorage.getItem("rwanda-currency")

  return savedCurrency === "USD" ? "USD" : "RWF"
}

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(getSavedTheme)
  const [currency, setCurrency] = useState(getSavedCurrency)

  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    )

    localStorage.setItem("rwanda-theme", theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem("rwanda-currency", currency)
  }, [currency])

  function toggleTheme() {
    setTheme((current) =>
      current === "light" ? "dark" : "light"
    )
  }

  function changeCurrency(newCurrency) {
    setCurrency(newCurrency)
  }

  function formatCurrency(amount) {
    const convertedAmount =
      currency === "USD"
        ? Number(amount) / EXCHANGE_RATE
        : Number(amount)

    return new Intl.NumberFormat(
      currency === "USD" ? "en-US" : "en-RW",
      {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }
    ).format(convertedAmount)
  }

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        currency,
        toggleTheme,
        changeCurrency,
        formatCurrency,
        exchangeRate: EXCHANGE_RATE,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  )
}
