
import {
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit"

import { userLoggedOut } from "../auth/authActions"

const MAX_BOOKING_HISTORY = 20

// Simulate booking API request
export const createBooking = createAsyncThunk(
  "booking/createBooking",

  async (bookingDetails, { rejectWithValue }) => {
    const delay = Math.floor(Math.random() * 1000 + 500)

    await new Promise((resolve) => setTimeout(resolve, delay))

    // 20% chance of failure
    const shouldFail = Math.random() < 0.2

    if (shouldFail) {
      return rejectWithValue(
        "Booking failed. Please try again."
      )
    }

    return {
      ...bookingDetails,
      id: `BOOK-${Date.now()}`,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    }
  },

  {
    // Prevent duplicate booking requests
    condition: (_, { getState }) => {
      return getState().booking.status !== "loading"
    },
  }
)

const initialState = {
  status: "idle",
  currentBooking: null,
  error: null,
  bookingHistory: [],
}

const bookingSlice = createSlice({
  name: "booking",
  initialState,

  reducers: {
    // Reset current booking
    bookingReset(state) {
      state.status = "idle"
      state.currentBooking = null
      state.error = null
    },

    // Clear booking history
    bookingHistoryCleared(state) {
      state.bookingHistory = []
    },
  },

  extraReducers: (builder) => {
    builder
      // Booking request started
      .addCase(createBooking.pending, (state) => {
        state.status = "loading"
        state.error = null
      })

      // Booking successful
      .addCase(createBooking.fulfilled, (state, action) => {
        state.status = "succeeded"
        state.currentBooking = action.payload

        // Add newest booking first
        state.bookingHistory.unshift(action.payload)

        // Keep only the latest 20 bookings
        state.bookingHistory = state.bookingHistory.slice(
          0,
          MAX_BOOKING_HISTORY
        )

        state.error = null
      })

      // Booking failed or cancelled
      .addCase(createBooking.rejected, (state, action) => {
        if (action.meta.aborted) {
          state.status = "idle"
          state.error = null
          return
        }

        state.status = "failed"

        const errorMessage = action.error?.message

        state.error =
          action.payload ||
          (
            errorMessage && errorMessage !== "Rejected"
              ? errorMessage
              : "An unexpected error occurred. Please try again."
          )

        state.currentBooking = null
      })

      // Reset booking after logout
      .addCase(userLoggedOut, () => initialState)
  },
})

// Actions
export const {
  bookingReset,
  bookingHistoryCleared,
} = bookingSlice.actions

// Selectors
export const selectBooking = (state) => state.booking

export const selectBookingStatus = (state) =>
  state.booking.status

export const selectCurrentBooking = (state) =>
  state.booking.currentBooking

export const selectBookingError = (state) =>
  state.booking.error

export const selectBookingHistory = (state) =>
  state.booking.bookingHistory

// Get the most recent booking
export const selectLatestBooking = (state) =>
  state.booking.bookingHistory[0] || null

export default bookingSlice.reducer
