
import { createSlice, createSelector } from "@reduxjs/toolkit"

const initialState = {
  totalBudget: 500000,
  expenses: [],
}

const budgetSlice = createSlice({
  name: "budget",
  initialState,

  reducers: {
    budgetUpdated(state, action) {
      const amount = Number(action.payload)

      if (amount >= 0) {
        state.totalBudget = amount
      }
    },

    expenseAdded: {
      reducer(state, action) {
        state.expenses.push(action.payload)
      },

      prepare(expense) {
        return {
          payload: {
            id: crypto.randomUUID(),
            title: expense.title,
            amount: Number(expense.amount) || 0,
            category: expense.category || "Other",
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

      if (expense) {
        expense.title = title
        expense.amount = Number(amount) || 0
        expense.category = category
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

// Basic selectors
export const selectBudget = (state) => state.budget
export const selectTotalBudget = (state) =>
  state.budget.totalBudget
export const selectExpenses = (state) =>
  state.budget.expenses

// Total amount spent
export const selectTotalSpent = createSelector(
  [selectExpenses],
  (expenses) =>
    expenses.reduce(
      (total, expense) => total + expense.amount,
      0
    )
)

// Remaining budget
export const selectRemainingBudget = createSelector(
  [selectTotalBudget, selectTotalSpent],
  (budget, spent) => budget - spent
)

// Budget progress percentage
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

// Check if spending exceeds the budget
export const selectIsOverBudget = createSelector(
  [selectTotalBudget, selectTotalSpent],
  (budget, spent) => spent > budget
)

// Expenses grouped by category
export const selectExpensesByCategory = createSelector(
  [selectExpenses],
  (expenses) => {
    return expenses.reduce((result, expense) => {
      const category = expense.category

      result[category] =
        (result[category] || 0) + expense.amount

      return result
    }, {})
  }
)

export default budgetSlice.reducer
