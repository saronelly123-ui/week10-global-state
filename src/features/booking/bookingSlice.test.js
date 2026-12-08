
import { describe, it, expect } from "vitest"

import bookingReducer, {
  createBooking,
  bookingReset,
  bookingHistoryCleared,
} from "./bookingSlice"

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

  it("should reset booking state", () => {
    const state = bookingReducer(
      {
        status: "succeeded",
        currentBooking: { id: "BOOK-1001" },
        error: null,
        bookingHistory: [{ id: "BOOK-1001" }],
      },
      bookingReset()
    )

    expect(state.status).toBe("idle")
    expect(state.currentBooking).toBe(null)
    expect(state.error).toBe(null)
  })

  it("should clear booking history", () => {
    const state = bookingReducer(
      {
        status: "succeeded",
        currentBooking: { id: "BOOK-1001" },
        error: null,
        bookingHistory: [{ id: "BOOK-1001" }],
      },
      bookingHistoryCleared()
    )

    expect(state.bookingHistory).toEqual([])
  })
})
