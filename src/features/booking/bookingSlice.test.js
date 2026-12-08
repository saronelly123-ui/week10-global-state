
import { describe, it, expect } from "vitest"
import { configureStore } from "@reduxjs/toolkit"

import bookingReducer, {
  createBooking,
  bookingReset,
  bookingHistoryCleared,
  selectLatestBooking,
} from "./bookingSlice"

import { userLoggedOut } from "../auth/authActions"

const startRequest = (state, requestId) =>
  bookingReducer(
    state,
    createBooking.pending(requestId, {})
  )

describe("Booking Slice", () => {
  it("should return the initial state", () => {
    const state = bookingReducer(undefined, {
      type: "unknown",
    })

    expect(state.status).toBe("idle")
    expect(state.currentBooking).toBe(null)
    expect(state.error).toBe(null)
    expect(state.bookingHistory).toEqual([])
    expect(state.activeRequestId).toBe(null)
  })

  it("should set status to loading when booking starts", () => {
    const state = bookingReducer(
      undefined,
      createBooking.pending("request-1", {})
    )

    expect(state.status).toBe("loading")
    expect(state.error).toBe(null)
    expect(state.activeRequestId).toBe("request-1")
  })

  it("should save booking when booking succeeds", () => {
    const booking = {
      id: "BOOK-1001",
      destination: "Kigali",
      status: "confirmed",
    }

    const pendingState = startRequest(undefined, "request-1")

    const state = bookingReducer(
      pendingState,
      createBooking.fulfilled(booking, "request-1", {})
    )

    expect(state.status).toBe("succeeded")
    expect(state.currentBooking).toEqual(booking)
    expect(state.bookingHistory).toHaveLength(1)
    expect(state.activeRequestId).toBe(null)
  })

  it("should add new bookings without deleting previous history", () => {
    const firstBooking = { id: "BOOK-1001" }
    const secondBooking = { id: "BOOK-1002" }

    const initialState = {
      status: "succeeded",
      currentBooking: firstBooking,
      error: null,
      bookingHistory: [firstBooking],
      activeRequestId: null,
    }

    const pendingState = startRequest(
      initialState,
      "request-2"
    )

    const state = bookingReducer(
      pendingState,
      createBooking.fulfilled(secondBooking, "request-2", {})
    )

    expect(state.currentBooking).toEqual(secondBooking)
    expect(state.bookingHistory).toEqual([
      secondBooking,
      firstBooking,
    ])
  })

  it("should keep only the latest 20 bookings", () => {
    const previousBookings = Array.from(
      { length: 20 },
      (_, index) => ({
        id: `BOOK-${index + 1}`,
      })
    )

    const newBooking = {
      id: "BOOK-21",
    }

    const initialState = {
      status: "succeeded",
      currentBooking: previousBookings[0],
      error: null,
      bookingHistory: previousBookings,
      activeRequestId: null,
    }

    const pendingState = startRequest(
      initialState,
      "request-21"
    )

    const state = bookingReducer(
      pendingState,
      createBooking.fulfilled(newBooking, "request-21", {})
    )

    expect(state.bookingHistory).toHaveLength(20)
    expect(state.bookingHistory[0]).toEqual(newBooking)
    expect(state.bookingHistory).not.toContainEqual(
      previousBookings[19]
    )
  })

  it("should return the latest booking from the selector", () => {
    const latestBooking = {
      id: "BOOK-1002",
    }

    const state = {
      booking: {
        status: "succeeded",
        currentBooking: latestBooking,
        error: null,
        bookingHistory: [
          latestBooking,
          { id: "BOOK-1001" },
        ],
        activeRequestId: null,
      },
    }

    expect(selectLatestBooking(state)).toEqual(latestBooking)
  })

  it("should return null when there is no booking history", () => {
    const state = {
      booking: {
        status: "idle",
        currentBooking: null,
        error: null,
        bookingHistory: [],
        activeRequestId: null,
      },
    }

    expect(selectLatestBooking(state)).toBe(null)
  })

  it("should set error when booking fails", () => {
    const pendingState = startRequest(undefined, "request-1")

    const state = bookingReducer(
      pendingState,
      createBooking.rejected(
        null,
        "request-1",
        {},
        "Booking failed. Please try again."
      )
    )

    expect(state.status).toBe("failed")
    expect(state.error).toBe(
      "Booking failed. Please try again."
    )
    expect(state.activeRequestId).toBe(null)
  })

  it("should use a fallback message when booking error is missing", () => {
    const pendingState = startRequest(undefined, "request-1")

    const state = bookingReducer(
      pendingState,
      createBooking.rejected(
        null,
        "request-1",
        {}
      )
    )

    expect(state.status).toBe("failed")
    expect(state.error).toBe(
      "An unexpected error occurred. Please try again."
    )
  })

  it("should keep booking history when a booking fails", () => {
    const previousBooking = { id: "BOOK-1001" }

    const initialState = {
      status: "succeeded",
      currentBooking: previousBooking,
      error: null,
      bookingHistory: [previousBooking],
      activeRequestId: null,
    }

    const pendingState = startRequest(
      initialState,
      "request-2"
    )

    const state = bookingReducer(
      pendingState,
      createBooking.rejected(
        null,
        "request-2",
        {},
        "Booking failed. Please try again."
      )
    )

    expect(state.status).toBe("failed")
    expect(state.currentBooking).toBe(null)
    expect(state.bookingHistory).toEqual([previousBooking])
  })

  it("should return to idle when booking is aborted", () => {
    const pendingState = startRequest(undefined, "request-1")

    const state = bookingReducer(
      pendingState,
      createBooking.rejected(
        { name: "AbortError", message: "Aborted" },
        "request-1",
        {}
      )
    )

    expect(state.status).toBe("idle")
    expect(state.error).toBe(null)
    expect(state.activeRequestId).toBe(null)
  })

  it("should reset current booking without clearing history", () => {
    const previousBooking = { id: "BOOK-1001" }

    const initialState = {
      status: "succeeded",
      currentBooking: previousBooking,
      error: "Previous error",
      bookingHistory: [previousBooking],
      activeRequestId: null,
    }

    const state = bookingReducer(
      initialState,
      bookingReset()
    )

    expect(state.status).toBe("idle")
    expect(state.currentBooking).toBe(null)
    expect(state.error).toBe(null)
    expect(state.bookingHistory).toEqual([previousBooking])
    expect(state.activeRequestId).toBe(null)
  })

  it("should clear history without deleting current booking", () => {
    const currentBooking = { id: "BOOK-1001" }

    const state = bookingReducer(
      {
        status: "succeeded",
        currentBooking,
        error: null,
        bookingHistory: [currentBooking],
        activeRequestId: null,
      },
      bookingHistoryCleared()
    )

    expect(state.bookingHistory).toEqual([])
    expect(state.currentBooking).toEqual(currentBooking)
  })

  it("should reset all booking data after logout", () => {
    const state = bookingReducer(
      {
        status: "succeeded",
        currentBooking: { id: "BOOK-1001" },
        error: "Previous error",
        bookingHistory: [{ id: "BOOK-1001" }],
        activeRequestId: "request-1",
      },
      userLoggedOut()
    )

    expect(state.status).toBe("idle")
    expect(state.currentBooking).toBe(null)
    expect(state.error).toBe(null)
    expect(state.bookingHistory).toEqual([])
    expect(state.activeRequestId).toBe(null)
  })

  it("should ignore an old successful request after reset", () => {
    const pendingState = startRequest(undefined, "request-1")

    const resetState = bookingReducer(
      pendingState,
      bookingReset()
    )

    const state = bookingReducer(
      resetState,
      createBooking.fulfilled(
        { id: "BOOK-OLD" },
        "request-1",
        {}
      )
    )

    expect(state.status).toBe("idle")
    expect(state.currentBooking).toBe(null)
    expect(state.bookingHistory).toEqual([])
    expect(state.activeRequestId).toBe(null)
  })

  it("should ignore an old failed request after logout", () => {
    const pendingState = startRequest(undefined, "request-1")

    const logoutState = bookingReducer(
      pendingState,
      userLoggedOut()
    )

    const state = bookingReducer(
      logoutState,
      createBooking.rejected(
        null,
        "request-1",
        {},
        "Old booking error"
      )
    )

    expect(state.status).toBe("idle")
    expect(state.currentBooking).toBe(null)
    expect(state.error).toBe(null)
    expect(state.bookingHistory).toEqual([])
    expect(state.activeRequestId).toBe(null)
  })

  it("should prevent a second booking while one is loading", async () => {
    const store = configureStore({
      reducer: {
        booking: bookingReducer,
      },
      preloadedState: {
        booking: {
          status: "loading",
          currentBooking: null,
          error: null,
          bookingHistory: [],
          activeRequestId: "existing-request",
        },
      },
    })

    const result = await store.dispatch(createBooking({}))

    expect(result.meta.condition).toBe(true)
    expect(store.getState().booking.status).toBe("loading")
    expect(store.getState().booking.bookingHistory).toEqual([])
  })
})
