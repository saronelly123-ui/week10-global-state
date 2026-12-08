
import { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  AlertTriangle,
} from "lucide-react"

import {
  budgetUpdated,
  expenseAdded,
  expenseRemoved,
  selectTotalBudget,
  selectTotalSpent,
  selectRemainingBudget,
  selectBudgetProgress,
  selectIsOverBudget,
  selectExpenses,
} from "./budgetSlice"

import { usePreferences } from "../../hooks/usePreferences"

const categories = [
  "Transport",
  "Accommodation",
  "Food",
  "Activities",
  "Shopping",
  "Other",
]

function BudgetDashboard() {
  const dispatch = useDispatch()
  const { formatCurrency, theme } = usePreferences()
  const dark = theme === "dark"

  const totalBudget = useSelector(selectTotalBudget)
  const totalSpent = useSelector(selectTotalSpent)
  const remainingBudget = useSelector(selectRemainingBudget)
  const progress = useSelector(selectBudgetProgress)
  const isOverBudget = useSelector(selectIsOverBudget)
  const expenses = useSelector(selectExpenses)

  const [budgetInput, setBudgetInput] = useState(String(totalBudget))
  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("Transport")

  const cardClass = `rounded-2xl border p-5 shadow-sm transition-colors duration-300 ${
    dark
      ? "border-slate-700 bg-slate-900 text-white"
      : "border-slate-200 bg-white text-slate-900"
  }`

  const inputClass = `w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-500 ${
    dark
      ? "border-slate-600 bg-slate-800 text-white"
      : "border-slate-300 bg-white text-slate-900"
  }`

  const mutedText = dark ? "text-slate-400" : "text-slate-500"

  function handleBudgetUpdate(event) {
    event.preventDefault()

    const value = Number(budgetInput)

    if (
      budgetInput.trim() === "" ||
      !Number.isFinite(value) ||
      value < 0
    ) {
      return
    }

    dispatch(budgetUpdated(value))
  }

  function handleAddExpense(event) {
    event.preventDefault()

    const expenseAmount = Number(amount)

    if (
      !title.trim() ||
      amount.trim() === "" ||
      !Number.isFinite(expenseAmount) ||
      expenseAmount <= 0
    ) {
      return
    }

    dispatch(
      expenseAdded({
        title: title.trim(),
        amount: expenseAmount,
        category,
      })
    )

    setTitle("")
    setAmount("")
    setCategory("Transport")
  }

  return (
    <div className="space-y-6">

      {/* Budget Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Total Budget"
          amount={formatCurrency(totalBudget)}
          icon={<Wallet size={22} />}
          color="text-blue-600"
          dark={dark}
        />

        <SummaryCard
          title="Total Spent"
          amount={formatCurrency(totalSpent)}
          icon={<TrendingUp size={22} />}
          color="text-orange-600"
          dark={dark}
        />

        <SummaryCard
          title="Remaining"
          amount={formatCurrency(remainingBudget)}
          icon={<TrendingDown size={22} />}
          color={remainingBudget < 0 ? "text-red-600" : "text-green-600"}
          dark={dark}
        />

        <SummaryCard
          title="Budget Used"
          amount={`${progress}%`}
          icon={<Wallet size={22} />}
          color="text-cyan-600"
          dark={dark}
        />
      </div>

      {/* Over Budget Warning */}
      {isOverBudget && (
        <div className={`flex items-start gap-3 rounded-xl border p-4 ${
          dark
            ? "border-red-900 bg-red-950 text-red-200"
            : "border-red-300 bg-red-50 text-red-800"
        }`}>
          <AlertTriangle className="mt-0.5 shrink-0" />

          <div>
            <p className="font-bold">Budget exceeded!</p>
            <p className="text-sm">
              You have spent {formatCurrency(totalSpent - totalBudget)} more
              than your planned budget.
            </p>
          </div>
        </div>
      )}

      {/* Budget Progress */}
      <section className={cardClass}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-bold">Budget Progress</h3>
            <p className={`text-sm ${mutedText}`}>
              How much of your budget you have used
            </p>
          </div>

          <span className="font-bold text-cyan-600">
            {progress}%
          </span>
        </div>

        <div
          className={`h-4 overflow-hidden rounded-full ${
            dark ? "bg-slate-700" : "bg-slate-200"
          }`}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Budget used"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isOverBudget ? "bg-red-500" : "bg-cyan-500"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className={`mt-2 flex justify-between text-sm ${mutedText}`}>
          <span>{formatCurrency(totalSpent)} spent</span>
          <span>{formatCurrency(totalBudget)} budget</span>
        </div>
      </section>

      {/* Update Budget */}
      <section className={cardClass}>
        <h3 className="mb-4 text-lg font-bold">
          Set Your Trip Budget
        </h3>

        <form
          onSubmit={handleBudgetUpdate}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="number"
            min="0"
            step="1"
            value={budgetInput}
            onChange={(event) => setBudgetInput(event.target.value)}
            className={inputClass}
            placeholder="Enter total budget"
            aria-label="Total trip budget"
          />

          <button
            type="submit"
            className="rounded-lg bg-cyan-600 px-5 py-2 font-semibold text-white transition hover:bg-cyan-700"
          >
            Update Budget
          </button>
        </form>
      </section>

      {/* Add Expense */}
      <section className={cardClass}>
        <h3 className="mb-4 text-lg font-bold">
          Add an Expense
        </h3>

        <form onSubmit={handleAddExpense} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Expense name
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className={inputClass}
              placeholder="e.g. Hotel accommodation"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Amount
            </label>

            <input
              type="number"
              min="1"
              step="1"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className={inputClass}
              placeholder="Enter amount"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Category
            </label>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={inputClass}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-600 px-5 py-2 font-semibold text-white transition hover:bg-cyan-700"
            >
              <Plus size={18} />
              Add Expense
            </button>
          </div>
        </form>
      </section>

      {/* Expense List */}
      <section className={cardClass}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">Your Expenses</h3>

          <span className={`text-sm ${mutedText}`}>
            {expenses.length} {expenses.length === 1 ? "expense" : "expenses"}
          </span>
        </div>

        {expenses.length === 0 ? (
          <div className={`rounded-xl p-8 text-center ${
            dark ? "bg-slate-800" : "bg-slate-50"
          }`}>
            <Wallet className="mx-auto mb-3 text-slate-400" size={32} />

            <p className="font-medium">No expenses yet</p>

            <p className={`mt-1 text-sm ${mutedText}`}>
              Add your first trip expense using the form above.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {expenses.map((expense) => (
              <div
                key={expense.id}
                className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                  dark ? "border-slate-700" : "border-slate-200"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {expense.title}
                  </p>

                  <p className={`mt-1 text-sm ${mutedText}`}>
                    {expense.category} ·{" "}
                    {new Date(expense.date).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="font-bold text-orange-600">
                    {formatCurrency(expense.amount)}
                  </span>

                  <button
                    type="button"
                    onClick={() => dispatch(expenseRemoved(expense.id))}
                    className={`rounded-lg p-2 text-red-600 transition ${
                      dark ? "hover:bg-red-950" : "hover:bg-red-50"
                    }`}
                    aria-label={`Delete ${expense.title}`}
                    title="Delete expense"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function SummaryCard({ title, amount, icon, color, dark }) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm transition-colors duration-300 ${
        dark
          ? "border-slate-700 bg-slate-900 text-white"
          : "border-slate-200 bg-white text-slate-900"
      }`}
    >
      <div className={`mb-3 ${color}`}>
        {icon}
      </div>

      <p className={`text-sm ${
        dark ? "text-slate-400" : "text-slate-500"
      }`}>
        {title}
      </p>

      <p className="mt-1 break-words text-xl font-bold">
        {amount}
      </p>
    </div>
  )
}

export default BudgetDashboard
