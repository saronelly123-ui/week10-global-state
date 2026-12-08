
import { useDispatch, useSelector } from "react-redux"
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  RotateCcw,
} from "lucide-react"

import {
  createBooking,
  bookingReset,
  selectBookingStatus,
  selectCurrentBooking,
  selectBookingError,
  selectBookingHistory,
} from "./bookingSlice"

import { selectActivities } from "../itinerary/itinerarySlice"
import { selectTotalSpent } from "../budget/budgetSlice"

import { useAuth } from "../../hooks/useAuth"
import { usePreferences } from "../../hooks/usePreferences"

function CheckoutPanel() {
  const dispatch = useDispatch()

  const activities = useSelector(selectActivities)
  const totalSpent = useSelector(selectTotalSpent)

  const status = useSelector(selectBookingStatus)
  const currentBooking = useSelector(selectCurrentBooking)
  const error = useSelector(selectBookingError)
  const bookingHistory = useSelector(selectBookingHistory)

  const { user } = useAuth()
  const { formatCurrency, theme } = usePreferences()

  const dark = theme === "dark"
  const isLoading = status === "loading"
  const hasActivities = activities.length > 0

  const cardClass = `rounded-2xl border p-5 shadow-sm transition-colors duration-300 ${
    dark
      ? "border-slate-700 bg-slate-900 text-white"
      : "border-slate-200 bg-white text-slate-900"
  }`

  const mutedText = dark ? "text-slate-400" : "text-slate-500"

  const innerCardClass = dark
    ? "border-slate-700 bg-slate-800"
    : "border-slate-200 bg-slate-50"

  function handleBooking() {
    if (!hasActivities || isLoading) return

    dispatch(
      createBooking({
        travelerName: user?.name || "Guest",
        activities: activities.map((activity) => ({
          id: activity.id,
          title: activity.title,
          dayId: activity.dayId,
          cost: activity.cost,
        })),
        totalCost: totalSpent,
      })
    )
  }

  function handleNewBooking() {
    dispatch(bookingReset())
  }

  return (
    <div className="space-y-6">

      {/* Checkout Summary */}
      <section className={cardClass}>
        <div className="mb-4 flex items-center gap-3">
          <CalendarCheck className="text-cyan-600" size={25} />

          <div>
            <h3 className="text-lg font-bold">Trip Checkout</h3>
            <p className={`text-sm ${mutedText}`}>
              Review your itinerary before confirming your booking.
            </p>
          </div>
        </div>

        {!hasActivities ? (
          <div className={`rounded-xl p-6 text-center ${innerCardClass}`}>
            <CalendarCheck
              className="mx-auto mb-3 text-slate-400"
              size={32}
            />

            <p className="font-semibold">Your itinerary is empty</p>

            <p className={`mt-1 text-sm ${mutedText}`}>
              Add activities to your itinerary before checking out.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-4 space-y-3">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className={`flex items-center justify-between gap-3 rounded-lg border p-3 ${
                    dark ? "border-slate-700" : "border-slate-200"
                  }`}
                >
                  <div>
                    <p className="font-medium">{activity.title}</p>

                    <p className={`text-sm ${mutedText}`}>
                      {activity.type || "Activity"}
                    </p>
                  </div>

                  <span className="font-semibold">
                    {formatCurrency(activity.cost)}
                  </span>
                </div>
              ))}
            </div>

            <div className={`flex items-center justify-between border-t pt-4 ${
              dark ? "border-slate-700" : "border-slate-200"
            }`}>
              <span className="font-semibold">
                Estimated Trip Cost
              </span>

              <span className="text-xl font-bold text-cyan-600">
                {formatCurrency(totalSpent)}
              </span>
            </div>
          </>
        )}

        <button
          type="button"
          onClick={handleBooking}
          disabled={!hasActivities || isLoading || status === "succeeded"}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-600 px-5 py-3 font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2"
        >
          {isLoading ? (
            <>
              <Clock size={18} className="animate-spin" />
              Processing Booking...
            </>
          ) : status === "succeeded" ? (
            <>
              <CheckCircle2 size={18} />
              Booking Confirmed
            </>
          ) : (
            <>
              <CalendarCheck size={18} />
              Confirm Booking
            </>
          )}
        </button>
      </section>

      {/* Loading State */}
      {isLoading && (
        <div
          role="status"
          className={`flex items-center gap-3 rounded-xl border p-4 ${
            dark
              ? "border-cyan-900 bg-cyan-950 text-cyan-200"
              : "border-cyan-200 bg-cyan-50 text-cyan-800"
          }`}
        >
          <Clock className="animate-spin" />

          <div>
            <p className="font-semibold">
              Processing your booking
            </p>

            <p className="text-sm">
              Please wait while we confirm your trip...
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {status === "failed" && (
        <div
          role="alert"
          className={`rounded-xl border p-4 ${
            dark
              ? "border-red-900 bg-red-950 text-red-200"
              : "border-red-300 bg-red-50 text-red-800"
          }`}
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 shrink-0" />

            <div>
              <p className="font-bold">Booking Failed</p>

              <p className="mt-1 text-sm">
                {error || "Something went wrong. Please try again."}
              </p>

              <button
                type="button"
                onClick={handleBooking}
                disabled={!hasActivities}
                className="mt-3 flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                <RotateCcw size={16} />
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success State */}
      {status === "succeeded" && currentBooking && (
        <div
          role="status"
          className={`rounded-xl border p-5 ${
            dark
              ? "border-green-900 bg-green-950 text-green-200"
              : "border-green-300 bg-green-50 text-green-900"
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 size={24} />

            <h3 className="text-lg font-bold">
              Booking Confirmed!
            </h3>
          </div>

          <p className="mt-2 text-sm">
            Your Rwanda trip has been booked successfully.
          </p>

          <div className={`mt-4 space-y-2 rounded-lg p-4 text-sm ${
            dark ? "bg-black/20" : "bg-white/70"
          }`}>
            <p>
              <strong>Booking ID:</strong> {currentBooking.id}
            </p>

            <p>
              <strong>Traveler:</strong> {currentBooking.travelerName}
            </p>

            <p>
              <strong>Activities:</strong>{" "}
              {currentBooking.activities.length}
            </p>

            <p>
              <strong>Total:</strong>{" "}
              {formatCurrency(currentBooking.totalCost)}
            </p>

            <p>
              <strong>Status:</strong> {currentBooking.status}
            </p>
          </div>

          <button
            type="button"
            onClick={handleNewBooking}
            className="mt-4 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-800"
          >
            Start New Booking
          </button>
        </div>
      )}

      {/* Booking History */}
      {bookingHistory.length > 0 && (
        <section className={cardClass}>
          <h3 className="mb-4 text-lg font-bold">
            Booking History
          </h3>

          <div className="space-y-3">
            {bookingHistory.map((booking) => (
              <div
                key={booking.id}
                className={`flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between ${
                  dark ? "border-slate-700" : "border-slate-200"
                }`}
              >
                <div>
                  <p className="font-semibold">{booking.id}</p>

                  <p className={`text-sm ${mutedText}`}>
                    {new Date(booking.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-green-600">
                    {booking.status}
                  </span>

                  <span className="font-bold">
                    {formatCurrency(booking.totalCost)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default CheckoutPanel
