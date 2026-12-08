
import {
  createSlice,
  nanoid,
  createSelector,
} from "@reduxjs/toolkit"

import {
  createBooking,
  bookingReset,
} from "../booking/bookingSlice"

import { userLoggedOut } from "../auth/authActions"

const initialState = {
  days: [
    { id: "day-1", title: "Day 1" },
    { id: "day-2", title: "Day 2" },
    { id: "day-3", title: "Day 3" },
  ],
  activities: [],
  bookingStatus: "idle",
  activeBookingRequestId: null,
}

function isItineraryLocked(state) {
  return (
    state.bookingStatus === "loading" ||
    state.bookingStatus === "succeeded"
  )
}

function normalizeActivityOrders(state, dayId) {
  state.activities
    .filter((activity) => activity.dayId === dayId)
    .sort((a, b) => a.order - b.order)
    .forEach((activity, index) => {
      activity.order = index
    })
}

const itinerarySlice = createSlice({
  name: "itinerary",
  initialState,

  reducers: {
    dayAdded: {
      reducer(state, action) {
        if (isItineraryLocked(state)) return
        state.days.push(action.payload)
      },
      prepare(title) {
        return {
          payload: {
            id: nanoid(),
            title,
          },
        }
      },
    },

    activityAdded: {
      reducer(state, action) {
        if (isItineraryLocked(state)) return

        const dayActivities = state.activities.filter(
          (activity) => activity.dayId === action.payload.dayId
        )

        state.activities.push({
          ...action.payload,
          order: dayActivities.length,
        })
      },
      prepare(activity, dayId) {
        return {
          payload: {
            id: nanoid(),
            dayId,
            destinationId: activity.destinationId,
            title: activity.title,
            type: activity.type,
            cost: Number(activity.cost) || 0,
            notes: activity.notes || "",
            createdAt: new Date().toISOString(),
          },
        }
      },
    },

    activityRemoved(state, action) {
      if (isItineraryLocked(state)) return

      const activity = state.activities.find(
        (item) => item.id === action.payload
      )

      if (!activity) return

      const dayId = activity.dayId

      state.activities = state.activities.filter(
        (item) => item.id !== action.payload
      )

      normalizeActivityOrders(state, dayId)
    },

    activityNotesUpdated(state, action) {
      if (isItineraryLocked(state)) return

      const { id, notes } = action.payload

      const activity = state.activities.find(
        (item) => item.id === id
      )

      if (activity) activity.notes = notes
    },

    activityMoved(state, action) {
      if (isItineraryLocked(state)) return

      const { activityId, targetDayId } = action.payload

      const activity = state.activities.find(
        (item) => item.id === activityId
      )

      if (!activity) return

      const targetDayExists = state.days.some(
        (day) => day.id === targetDayId
      )

      if (!targetDayExists || activity.dayId === targetDayId) return

      const sourceDayId = activity.dayId
      activity.dayId = targetDayId

      normalizeActivityOrders(state, sourceDayId)
      normalizeActivityOrders(state, targetDayId)
    },

    activityReordered(state, action) {
      if (isItineraryLocked(state)) return

      const { activityId, direction } = action.payload

      const activity = state.activities.find(
        (item) => item.id === activityId
      )

      if (!activity) return

      const dayActivities = state.activities
        .filter((item) => item.dayId === activity.dayId)
        .sort((a, b) => a.order - b.order)

      const currentIndex = dayActivities.findIndex(
        (item) => item.id === activityId
      )

      const newIndex =
        direction === "up"
          ? currentIndex - 1
          : direction === "down"
            ? currentIndex + 1
            : currentIndex

      if (newIndex < 0 || newIndex >= dayActivities.length) return

      const otherActivity = dayActivities[newIndex]
      const oldOrder = activity.order

      activity.order = otherActivity.order
      otherActivity.order = oldOrder
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(createBooking.pending, (state, action) => {
        state.bookingStatus = "loading"
        state.activeBookingRequestId = action.meta.requestId
      })

      .addCase(createBooking.fulfilled, (state, action) => {
        if (
          state.activeBookingRequestId !== action.meta.requestId
        ) {
          return
        }

        state.activities = []
        state.bookingStatus = "succeeded"
        state.activeBookingRequestId = null
      })

      .addCase(createBooking.rejected, (state, action) => {
        if (
          state.activeBookingRequestId !== action.meta.requestId
        ) {
          return
        }

        state.bookingStatus = "idle"
        state.activeBookingRequestId = null
      })

      .addCase(bookingReset, (state) => {
        state.bookingStatus = "idle"
        state.activeBookingRequestId = null
      })

      .addCase(userLoggedOut, () => initialState)
  },
})

export const {
  dayAdded,
  activityAdded,
  activityRemoved,
  activityNotesUpdated,
  activityMoved,
  activityReordered,
} = itinerarySlice.actions

export const selectItinerary = (state) => state.itinerary
export const selectDays = (state) => state.itinerary.days
export const selectActivities = (state) => state.itinerary.activities

export const selectActivitiesForDay = createSelector(
  [selectActivities, (_state, dayId) => dayId],
  (activities, dayId) =>
    activities
      .filter((activity) => activity.dayId === dayId)
      .sort((a, b) => a.order - b.order)
)

export const selectActivityCount = createSelector(
  [selectActivities],
  (activities) => activities.length
)

export default itinerarySlice.reducer
