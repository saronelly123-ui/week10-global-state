
import {
  createSlice,
  nanoid,
  createSelector,
} from "@reduxjs/toolkit"

import { createBooking } from "../booking/bookingSlice"
import { userLoggedOut } from "../auth/authActions"

const initialState = {
  days: [
    { id: "day-1", title: "Day 1" },
    { id: "day-2", title: "Day 2" },
    { id: "day-3", title: "Day 3" },
  ],
  activities: [],
}

const itinerarySlice = createSlice({
  name: "itinerary",
  initialState,

  reducers: {
    // Add a new day
    dayAdded: {
      reducer(state, action) {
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

    // Add activity to a day
    activityAdded: {
      reducer(state, action) {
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

    // Remove activity
    activityRemoved(state, action) {
      state.activities = state.activities.filter(
        (activity) => activity.id !== action.payload
      )
    },

    // Update activity notes
    activityNotesUpdated(state, action) {
      const { id, notes } = action.payload

      const activity = state.activities.find(
        (item) => item.id === id
      )

      if (activity) {
        activity.notes = notes
      }
    },

    // Move activity to another day
    activityMoved(state, action) {
      const { activityId, targetDayId } = action.payload

      const activity = state.activities.find(
        (item) => item.id === activityId
      )

      if (!activity) return

      const targetDayExists = state.days.some(
        (day) => day.id === targetDayId
      )

      if (!targetDayExists || activity.dayId === targetDayId) return

      activity.dayId = targetDayId

      const targetActivities = state.activities.filter(
        (item) => item.dayId === targetDayId
      )

      activity.order = targetActivities.length - 1
    },

    // Reorder activities up or down
    activityReordered(state, action) {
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
          : currentIndex + 1

      if (newIndex < 0 || newIndex >= dayActivities.length) return

      const otherActivity = dayActivities[newIndex]

      const oldOrder = activity.order
      activity.order = otherActivity.order
      otherActivity.order = oldOrder
    },
  },

  extraReducers: (builder) => {
    builder
      // Cross-slice 1: Clear activities after successful booking
      .addCase(createBooking.fulfilled, (state) => {
        state.activities = []
      })

      // Cross-slice 2: Reset itinerary after logout
      .addCase(userLoggedOut, () => initialState)
  },
})

// Actions
export const {
  dayAdded,
  activityAdded,
  activityRemoved,
  activityNotesUpdated,
  activityMoved,
  activityReordered,
} = itinerarySlice.actions

// Basic selectors
export const selectItinerary = (state) => state.itinerary
export const selectDays = (state) => state.itinerary.days
export const selectActivities = (state) => state.itinerary.activities

// Memoized selector: activities belonging to one day
export const selectActivitiesForDay = createSelector(
  [selectActivities, (_state, dayId) => dayId],
  (activities, dayId) =>
    activities
      .filter((activity) => activity.dayId === dayId)
      .sort((a, b) => a.order - b.order)
)

// Memoized selector: total number of activities
export const selectActivityCount = createSelector(
  [selectActivities],
  (activities) => activities.length
)

export default itinerarySlice.reducer
