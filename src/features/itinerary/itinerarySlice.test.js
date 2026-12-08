
import { describe, it, expect } from "vitest"

import itineraryReducer, {
  dayAdded,
  activityAdded,
  activityRemoved,
  activityNotesUpdated,
  activityMoved,
  activityReordered,
  selectActivitiesForDay,
  selectActivityCount,
} from "./itinerarySlice"

import {
  createBooking,
  bookingReset,
} from "../booking/bookingSlice"

const createActivity = (title, cost = 10000) => ({
  destinationId: "kigali",
  title,
  type: "Activity",
  cost,
})

describe("Itinerary Slice", () => {
  it("should initialize with three days and no activities", () => {
    const state = itineraryReducer(undefined, { type: "init" })

    expect(state.days).toHaveLength(3)
    expect(state.activities).toHaveLength(0)
    expect(state.bookingStatus).toBe("idle")
  })

  it("should add a new day", () => {
    const state = itineraryReducer(
      undefined,
      dayAdded("Day 4")
    )

    expect(state.days).toHaveLength(4)
    expect(state.days[3].title).toBe("Day 4")
  })

  it("should add an activity to a day", () => {
    const state = itineraryReducer(
      undefined,
      activityAdded(createActivity("Visit Kigali"), "day-1")
    )

    expect(state.activities).toHaveLength(1)
    expect(state.activities[0].title).toBe("Visit Kigali")
    expect(state.activities[0].dayId).toBe("day-1")
  })

  it("should remove an activity", () => {
    let state = itineraryReducer(
      undefined,
      activityAdded(createActivity("Visit Kigali"), "day-1")
    )

    const activityId = state.activities[0].id

    state = itineraryReducer(
      state,
      activityRemoved(activityId)
    )

    expect(state.activities).toHaveLength(0)
  })

  it("should normalize activity order after removing an activity", () => {
    let state = itineraryReducer(undefined, { type: "init" })

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity A"), "day-1")
    )

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity B"), "day-1")
    )

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity C"), "day-1")
    )

    const removedId = state.activities[1].id

    state = itineraryReducer(state, activityRemoved(removedId))

    const activities = selectActivitiesForDay(
      { itinerary: state },
      "day-1"
    )

    expect(activities.map((activity) => activity.title)).toEqual([
      "Activity A",
      "Activity C",
    ])

    expect(activities.map((activity) => activity.order)).toEqual([0, 1])
  })

  it("should update activity notes", () => {
    let state = itineraryReducer(
      undefined,
      activityAdded(createActivity("Visit Kigali"), "day-1")
    )

    const activityId = state.activities[0].id

    state = itineraryReducer(
      state,
      activityNotesUpdated({
        id: activityId,
        notes: "Bring a camera",
      })
    )

    expect(state.activities[0].notes).toBe("Bring a camera")
  })

  it("should move an activity to another day", () => {
    let state = itineraryReducer(
      undefined,
      activityAdded(createActivity("Visit Kigali"), "day-1")
    )

    const activityId = state.activities[0].id

    state = itineraryReducer(
      state,
      activityMoved({
        activityId,
        targetDayId: "day-2",
      })
    )

    expect(state.activities[0].dayId).toBe("day-2")
  })

  it("should normalize activity order after moving an activity", () => {
    let state = itineraryReducer(undefined, { type: "init" })

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity A"), "day-1")
    )

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity B"), "day-1")
    )

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity C"), "day-1")
    )

    const movedId = state.activities[1].id

    state = itineraryReducer(
      state,
      activityMoved({
        activityId: movedId,
        targetDayId: "day-2",
      })
    )

    const dayOne = selectActivitiesForDay(
      { itinerary: state },
      "day-1"
    )

    const dayTwo = selectActivitiesForDay(
      { itinerary: state },
      "day-2"
    )

    expect(dayOne.map((activity) => activity.order)).toEqual([0, 1])
    expect(dayTwo.map((activity) => activity.order)).toEqual([0])
    expect(dayTwo[0].title).toBe("Activity B")
  })

  it("should reorder activities within a day", () => {
    let state = itineraryReducer(undefined, { type: "init" })

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity A"), "day-1")
    )

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity B"), "day-1")
    )

    const firstActivityId = state.activities[0].id

    state = itineraryReducer(
      state,
      activityReordered({
        activityId: firstActivityId,
        direction: "down",
      })
    )

    const activities = selectActivitiesForDay(
      { itinerary: state },
      "day-1"
    )

    expect(activities[0].title).toBe("Activity B")
    expect(activities[1].title).toBe("Activity A")
  })

  it("should select the number of activities", () => {
    let state = itineraryReducer(undefined, { type: "init" })

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity A"), "day-1")
    )

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity B"), "day-2")
    )

    expect(
      selectActivityCount({ itinerary: state })
    ).toBe(2)
  })

  it("should not mutate the previous state", () => {
    let previousState = itineraryReducer(undefined, { type: "init" })

    previousState = itineraryReducer(
      previousState,
      activityAdded(createActivity("Visit Kigali"), "day-1")
    )

    const originalSnapshot = JSON.parse(
      JSON.stringify(previousState)
    )

    const nextState = itineraryReducer(
      previousState,
      activityNotesUpdated({
        id: previousState.activities[0].id,
        notes: "Updated notes",
      })
    )

    expect(previousState).toEqual(originalSnapshot)
    expect(nextState).not.toBe(previousState)
  })

  it("should clear activities after successful booking", () => {
    const initialState = {
      days: [
        { id: "day-1", title: "Day 1" },
      ],
      activities: [
        {
          id: "activity-1",
          dayId: "day-1",
          title: "Visit Kigali",
          order: 0,
        },
      ],
      bookingStatus: "idle",
      activeBookingRequestId: null,
    }

    const pendingState = itineraryReducer(
      initialState,
      createBooking.pending("request-1", {})
    )

    const state = itineraryReducer(
      pendingState,
      createBooking.fulfilled(
        { id: "BOOK-1001" },
        "request-1",
        {}
      )
    )

    expect(state.activities).toEqual([])
    expect(state.days).toHaveLength(1)
    expect(state.bookingStatus).toBe("succeeded")
  })

  it("should keep activities when booking fails", () => {
    const initialState = {
      days: [
        { id: "day-1", title: "Day 1" },
      ],
      activities: [
        {
          id: "activity-1",
          dayId: "day-1",
          title: "Visit Kigali",
          order: 0,
        },
      ],
      bookingStatus: "idle",
      activeBookingRequestId: null,
    }

    const pendingState = itineraryReducer(
      initialState,
      createBooking.pending("request-1", {})
    )

    const state = itineraryReducer(
      pendingState,
      createBooking.rejected(
        null,
        "request-1",
        {},
        "Booking failed"
      )
    )

    expect(state.activities).toHaveLength(1)
    expect(state.activities[0].title).toBe("Visit Kigali")
    expect(state.bookingStatus).toBe("idle")
  })

  it("should prevent adding activities while booking is loading", () => {
    let state = itineraryReducer(undefined, { type: "init" })

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity A"), "day-1")
    )

    state = itineraryReducer(
      state,
      createBooking.pending("request-2", {})
    )

    const previousCount = state.activities.length

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity B"), "day-1")
    )

    expect(state.activities).toHaveLength(previousCount)
    expect(state.bookingStatus).toBe("loading")
  })

  it("should prevent editing activities after successful booking", () => {
    let state = itineraryReducer(undefined, { type: "init" })

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity A"), "day-1")
    )

    const activityId = state.activities[0].id

    state = itineraryReducer(
      state,
      createBooking.pending("request-3", {})
    )

    state = itineraryReducer(
      state,
      createBooking.fulfilled(
        { id: "BOOK-1002" },
        "request-3",
        {}
      )
    )

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Activity B"), "day-1")
    )

    expect(state.activities).toHaveLength(0)
    expect(state.bookingStatus).toBe("succeeded")
  })

  it("should unlock itinerary after booking reset", () => {
    let state = itineraryReducer(undefined, { type: "init" })

    state = itineraryReducer(
      state,
      createBooking.pending("request-4", {})
    )

    state = itineraryReducer(state, bookingReset())

    state = itineraryReducer(
      state,
      activityAdded(createActivity("New Activity"), "day-1")
    )

    expect(state.bookingStatus).toBe("idle")
    expect(state.activities).toHaveLength(1)
  })

  it("should ignore stale booking success after reset", () => {
    let state = itineraryReducer(undefined, { type: "init" })

    state = itineraryReducer(
      state,
      activityAdded(createActivity("Keep this activity"), "day-1")
    )

    state = itineraryReducer(
      state,
      createBooking.pending("request-5", {})
    )

    state = itineraryReducer(state, bookingReset())

    state = itineraryReducer(
      state,
      createBooking.fulfilled(
        { id: "BOOK-1003" },
        "request-5",
        {}
      )
    )

    expect(state.activities).toHaveLength(1)
    expect(state.activities[0].title).toBe("Keep this activity")
    expect(state.bookingStatus).toBe("idle")
  })
})
