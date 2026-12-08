import { configureStore } from "@reduxjs/toolkit"

import itineraryReducer from "../features/itinerary/itinerarySlice"
import budgetReducer from "../features/budget/budgetSlice"
import bookingReducer from "../features/booking/bookingSlice"

import {
  loadPersistedState,
  savePersistedState,
} from "../utils/persistence"

export const store = configureStore({
  reducer: {
    itinerary: itineraryReducer,
    budget: budgetReducer,
    booking: bookingReducer,
  },

  // Restore itinerary and budget when the app starts
  preloadedState: loadPersistedState(),
})

// Throttled persistence: save at most once every 500ms
let saveTimer = null

store.subscribe(() => {
  if (saveTimer !== null) return

  saveTimer = setTimeout(() => {
    savePersistedState(store.getState())
    saveTimer = null
  }, 500)
})