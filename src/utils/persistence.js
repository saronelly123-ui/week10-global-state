
const STORAGE_KEY = "rwanda-explorer-state"

function isValidItinerary(itinerary) {
  return (
    itinerary &&
    Array.isArray(itinerary.days) &&
    Array.isArray(itinerary.activities)
  )
}

function isValidBudget(budget) {
  return (
    budget &&
    typeof budget.totalBudget === "number" &&
    Number.isFinite(budget.totalBudget) &&
    budget.totalBudget >= 0 &&
    Array.isArray(budget.expenses)
  )
}

export function loadPersistedState() {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY)

    if (!savedState) return undefined

    const parsedState = JSON.parse(savedState)

    return {
      itinerary: isValidItinerary(parsedState.itinerary)
        ? parsedState.itinerary
        : undefined,

      budget: isValidBudget(parsedState.budget)
        ? parsedState.budget
        : undefined,
    }
  } catch (error) {
    console.error("Could not load saved app state:", error)
    return undefined
  }
}

export function savePersistedState(state) {
  try {
    const stateToSave = {
      itinerary: state.itinerary,
      budget: state.budget,
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(stateToSave)
    )
  } catch (error) {
    console.error("Could not save saved app state:", error)
  }
}
