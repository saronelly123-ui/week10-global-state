
import { createSlice, createSelector } from "@reduxjs/toolkit"

const initialState = {
  totalBudget: 500000,
  expenses: [],
}

const getValidAmount = (value) => {
  const amount = Number(value)

  return Number.isFinite(amount) && amount >= 0
    ? amount
    : null
}

const budgetSlice = createSlice({
  name: "budget",
  initialState,

  reducers: {
    budgetUpdated(state, action) {
      const amount = getValidAmount(action.payload)

      if (amount !== null) {
        state.totalBudget = amount
      }
    },

    expenseAdded: {
      reducer(state, action) {
        state.expenses.push(action.payload)
      },

      prepare(expense) {
        const amount = getValidAmount(expense.amount)

        if (
          !expense.title?.trim() ||
          amount === null
        ) {
          throw new Error("A valid expense title and amount are required")
        }

        return {
          payload: {
            id: crypto.randomUUID(),
            title: expense.title.trim(),
            amount,
            category: expense.category?.trim() || "Other",
            date: new Date().toISOString(),
          },
        }
      },
    },

    expenseRemoved(state, action) {
      state.expenses = state.expenses.filter(
        (expense) => expense.id !== action.payload
      )
    },

    expenseUpdated(state, action) {
      const { id, title, amount, category } = action.payload

      const expense = state.expenses.find(
        (item) => item.id === id
      )

      const validAmount = getValidAmount(amount)

      if (
        expense &&
        title?.trim() &&
        validAmount !== null
      ) {
        expense.title = title.trim()
        expense.amount = validAmount
        expense.category = category?.trim() || "Other"
      }
    },

    budgetReset() {
      return initialState
    },
  },
})

export const {
  budgetUpdated,
  expenseAdded,
  expenseRemoved,
  expenseUpdated,
  budgetReset,
} = budgetSlice.actions

export const selectBudget = (state) => state.budget

export const selectTotalBudget = (state) =>
  state.budget.totalBudget

export const selectExpenses = (state) =>
  state.budget.expenses

export const selectTotalSpent = createSelector(
  [selectExpenses],
  (expenses) =>
    expenses.reduce(
      (total, expense) => total + expense.amount,
      0
    )
)

export const selectRemainingBudget = createSelector(
  [selectTotalBudget, selectTotalSpent],
  (budget, spent) => budget - spent
)

export const selectBudgetProgress = createSelector(
  [selectTotalBudget, selectTotalSpent],
  (budget, spent) => {
    if (budget <= 0) return 0

    return Math.min(
      Math.round((spent / budget) * 100),
      100
    )
  }
)

export const selectIsOverBudget = createSelector(
  [selectTotalBudget, selectTotalSpent],
  (budget, spent) => spent > budget
)

export const selectExpensesByCategory = createSelector(
  [selectExpenses],
  (expenses) =>
    expenses.reduce((result, expense) => {
      const category = expense.category

      result[category] =
        (result[category] || 0) + expense.amount

      return result
    }, {})
)

export default budgetSlice.reducer
