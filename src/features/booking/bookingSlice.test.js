
import { describe, it, expect } from "vitest"
import { configureStore } from "@reduxjs/toolkit"

import bookingReducer, {
  createBooking,
  bookingReset,
  bookingHistoryCleared,
} from "./bookingSlice"

import { userLoggedOut } from "../auth/authActions"

describe("Booking Slice", () => {
  it("should return the initial state", () => {
    const state = bookingReducer(undefined, {
      type: "unknown",
    })

    expect(state.status).toBe("idle")
    expect(state.currentBooking).toBe(null)
    expect(state.error).toBe(null)
    expect(state.bookingHistory).toEqual([])
  })

  it("should set status to loading when booking starts", () => {
    const state = bookingReducer(
      undefined,
      createBooking.pending("request-1", {})
    )

    expect(state.status).toBe("loading")
    expect(state.error).toBe(null)
  })

  it("should save booking when booking succeeds", () => {
    const booking = {
      id: "BOOK-1001",
      destination: "Kigali",
      status: "confirmed",
    }

    const state = bookingReducer(
      undefined,
      createBooking.fulfilled(booking, "request-1", {})
    )

    expect(state.status).toBe("succeeded")
    expect(state.currentBooking).toEqual(booking)
    expect(state.bookingHistory).toHaveLength(1)
  })

  it("should add new bookings without deleting previous history", () => {
    const firstBooking = { id: "BOOK-1001" }
    const secondBooking = { id: "BOOK-1002" }

    const initialState = {
      status: "succeeded",
      currentBooking: firstBooking,
      error: null,
      bookingHistory: [firstBooking],
    }

    const state = bookingReducer(
      initialState,
      createBooking.fulfilled(secondBooking, "request-2", {})
    )

    expect(state.currentBooking).toEqual(secondBooking)
    expect(state.bookingHistory).toEqual([
      firstBooking,
      secondBooking,
    ])
  })

  it("should set error when booking fails", () => {
    const state = bookingReducer(
      undefined,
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
  })

  it("should use a fallback message when booking error is missing", () => {
    const state = bookingReducer(
      undefined,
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

    const state = bookingReducer(
      {
        status: "loading",
        currentBooking: previousBooking,
        error: null,
        bookingHistory: [previousBooking],
      },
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
    const state = bookingReducer(
      {
        status: "loading",
        currentBooking: null,
        error: null,
        bookingHistory: [],
      },
      createBooking.rejected(
        { name: "AbortError", message: "Aborted" },
        "request-1",
        {},
      )
    )

    expect(state.status).toBe("idle")
    expect(state.error).toBe(null)
  })

  it("should reset current booking without clearing history", () => {
    const previousBooking = { id: "BOOK-1001" }

    const state = bookingReducer(
      {
        status: "succeeded",
        currentBooking: previousBooking,
        error: "Previous error",
        bookingHistory: [previousBooking],
      },
      bookingReset()
    )

    expect(state.status).toBe("idle")
    expect(state.currentBooking).toBe(null)
    expect(state.error).toBe(null)
    expect(state.bookingHistory).toEqual([previousBooking])
  })

  it("should clear history without deleting current booking", () => {
    const currentBooking = { id: "BOOK-1001" }

    const state = bookingReducer(
      {
        status: "succeeded",
        currentBooking,
        error: null,
        bookingHistory: [currentBooking],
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
      },
      userLoggedOut()
    )

    expect(state.status).toBe("idle")
    expect(state.currentBooking).toBe(null)
    expect(state.error).toBe(null)
    expect(state.bookingHistory).toEqual([])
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
        },
      },
    })

    const result = await store.dispatch(createBooking({}))

    expect(result.meta.condition).toBe(true)
    expect(store.getState().booking.status).toBe("loading")
    expect(store.getState().booking.bookingHistory).toEqual([])
  })
})
