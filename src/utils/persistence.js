const STORAGE_KEY = "rwanda-explorer-state"

export function loadPersistedState() {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY)

    if (!savedState) return undefined

    const parsedState = JSON.parse(savedState)

    return {
      itinerary:
        parsedState.itinerary &&
        Array.isArray(parsedState.itinerary.days) &&
        Array.isArray(parsedState.itinerary.activities)
          ? parsedState.itinerary
          : undefined,

      budget:
        parsedState.budget &&
        typeof parsedState.budget.totalBudget === "number" &&
        Array.isArray(parsedState.budget.expenses)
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
    console.error("Could not save app state:", error)
  }
}