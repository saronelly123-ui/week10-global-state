
import { useState } from "react"
import { useDispatch, useSelector } from "react-redux"

import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  CalendarDays,
  Wallet,
} from "lucide-react"

import {
  activityAdded,
  activityRemoved,
  activityMoved,
  activityReordered,
  activityNotesUpdated,
  dayAdded,
  selectDays,
  selectActivitiesForDay,
} from "./itinerarySlice"

import { bookingReset } from "../booking/bookingSlice"

import { useDestinations } from "../destinations/useDestinations"
import { usePreferences } from "../../hooks/usePreferences"

function ItineraryPanel() {
  const dispatch = useDispatch()

  const days = useSelector(selectDays)

  const bookingStatus = useSelector(
    (state) => state.itinerary.bookingStatus
  )

  const { data: destinations = [], isLoading } = useDestinations()

  const { theme, formatCurrency } = usePreferences()
  const dark = theme === "dark"

  const [selectedDestinationId, setSelectedDestinationId] =
    useState("")

  const [selectedDayId, setSelectedDayId] =
    useState("day-1")

  function handleAddActivity(event) {
    event.preventDefault()

    const destination = destinations.find(
      (item) => String(item.id) === selectedDestinationId
    )

    if (!destination || !selectedDayId) return

    // Prevent changes while booking is in progress.
    if (bookingStatus === "loading") return

    // Unlock itinerary after a successful booking.
    if (bookingStatus === "succeeded") {
      dispatch(bookingReset())
    }

    dispatch(
      activityAdded(
        {
          destinationId: destination.id,
          title: destination.name,
          type: destination.category,
          cost: destination.estimatedCost,
        },
        selectedDayId
      )
    )

    setSelectedDestinationId("")
  }

  function handleAddDay() {
    dispatch(dayAdded(`Day ${days.length + 1}`))
  }

  return (
    <section className="space-y-6">

      {/* Add activity form */}
      <form
        onSubmit={handleAddActivity}
        className={`rounded-2xl border p-5 shadow-sm ${
          dark
            ? "border-slate-700 bg-slate-800"
            : "border-slate-200 bg-white"
        }`}
      >
        <h3 className="mb-4 text-lg font-bold">
          Add Activity to Your Trip
        </h3>

        <div className="grid gap-3 sm:grid-cols-2">

          <select
            value={selectedDestinationId}
            onChange={(event) =>
              setSelectedDestinationId(event.target.value)
            }
            disabled={isLoading}
            className={`rounded-lg border px-3 py-3 ${
              dark
                ? "border-slate-600 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-900"
            }`}
            required
          >
            <option value="">
              {isLoading
                ? "Loading destinations..."
                : "Choose a destination"}
            </option>

            {destinations.map((destination) => (
              <option
                key={destination.id}
                value={destination.id}
              >
                {destination.name}
              </option>
            ))}
          </select>

          <select
            value={selectedDayId}
            onChange={(event) =>
              setSelectedDayId(event.target.value)
            }
            className={`rounded-lg border px-3 py-3 ${
              dark
                ? "border-slate-600 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-900"
            }`}
          >
            {days.map((day) => (
              <option key={day.id} value={day.id}>
                {day.title}
              </option>
            ))}
          </select>

        </div>

        <button
          type="submit"
          disabled={
            !selectedDestinationId ||
            isLoading ||
            bookingStatus === "loading"
          }
          className="mt-4 flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-3 font-semibold text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />
          Add to Itinerary
        </button>
      </form>

      {/* Days and activities */}
      <div className="space-y-5">

        {days.map((day) => (
          <DayCard
            key={day.id}
            day={day}
            days={days}
            dark={dark}
            formatCurrency={formatCurrency}
          />
        ))}

      </div>

      {/* Add day button */}
      <button
        type="button"
        onClick={handleAddDay}
        disabled={bookingStatus === "loading"}
        className="flex items-center gap-2 rounded-lg border border-cyan-600 px-5 py-3 font-semibold text-cyan-600 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-slate-800"
      >
        <Plus size={18} />
        Add Another Day
      </button>

    </section>
  )
}

function DayCard({ day, days, dark, formatCurrency }) {
  const dispatch = useDispatch()

  const activities = useSelector((state) =>
    selectActivitiesForDay(state, day.id)
  )

  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm ${
        dark
          ? "border-slate-700 bg-slate-800"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="text-cyan-500" />

          <h3 className="text-lg font-bold">
            {day.title}
          </h3>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            dark
              ? "bg-slate-700 text-slate-300"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {activities.length} activities
        </span>
      </div>

      {activities.length === 0 ? (
        <p
          className={`rounded-lg p-4 text-sm ${
            dark
              ? "bg-slate-900 text-slate-400"
              : "bg-slate-50 text-slate-500"
          }`}
        >
          No activities planned for this day yet.
        </p>
      ) : (
        <div className="space-y-4">

          {activities.map((activity, index) => (
            <article
              key={activity.id}
              className={`rounded-xl border p-4 ${
                dark
                  ? "border-slate-700 bg-slate-900"
                  : "border-slate-100 bg-slate-50"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">

                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold">
                    {activity.title}
                  </h4>

                  <p
                    className={`mt-1 text-sm ${
                      dark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {activity.type}
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-sm font-medium text-cyan-600">
                    <Wallet size={15} />
                    {formatCurrency(activity.cost)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    dispatch(activityRemoved(activity.id))
                  }
                  aria-label={`Remove ${activity.title}`}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-950"
                >
                  <Trash2 size={17} />
                </button>

              </div>

              {/* Notes */}
              <label className="mt-4 block">
                <span
                  className={`mb-2 block text-xs font-semibold ${
                    dark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  Activity notes
                </span>

                <textarea
                  value={activity.notes}
                  onChange={(event) =>
                    dispatch(
                      activityNotesUpdated({
                        id: activity.id,
                        notes: event.target.value,
                      })
                    )
                  }
                  placeholder="Add your notes..."
                  rows={2}
                  className={`w-full resize-y rounded-lg border p-3 text-sm outline-none focus:ring-2 focus:ring-cyan-500 ${
                    dark
                      ? "border-slate-700 bg-slate-800 text-white"
                      : "border-slate-200 bg-white text-slate-900"
                  }`}
                />
              </label>

              {/* Activity controls */}
              <div className="mt-3 flex flex-wrap items-center gap-2">

                <button
                  type="button"
                  onClick={() =>
                    dispatch(
                      activityReordered({
                        activityId: activity.id,
                        direction: "up",
                      })
                    )
                  }
                  disabled={index === 0}
                  className="rounded-lg border p-2 text-sm disabled:opacity-30"
                  aria-label="Move activity up"
                >
                  <ArrowUp size={16} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    dispatch(
                      activityReordered({
                        activityId: activity.id,
                        direction: "down",
                      })
                    )
                  }
                  disabled={index === activities.length - 1}
                  className="rounded-lg border p-2 text-sm disabled:opacity-30"
                  aria-label="Move activity down"
                >
                  <ArrowDown size={16} />
                </button>

                <select
                  value={day.id}
                  onChange={(event) =>
                    dispatch(
                      activityMoved({
                        activityId: activity.id,
                        targetDayId: event.target.value,
                      })
                    )
                  }
                  className={`ml-auto min-w-0 rounded-lg border px-2 py-2 text-sm ${
                    dark
                      ? "border-slate-700 bg-slate-800 text-white"
                      : "border-slate-200 bg-white text-slate-900"
                  }`}
                  aria-label="Move activity to another day"
                >
                  {days.map((targetDay) => (
                    <option
                      key={targetDay.id}
                      value={targetDay.id}
                    >
                      Move to {targetDay.title}
                    </option>
                  ))}
                </select>

              </div>
            </article>
          ))}

        </div>
      )}
    </div>
  )
}

export default ItineraryPanel
