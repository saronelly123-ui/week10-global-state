
import { describe, it, expect } from "vitest"

import budgetReducer, {
  budgetUpdated,
  expenseAdded,
  expenseRemoved,
  expenseUpdated,
  budgetReset,
  selectTotalSpent,
  selectRemainingBudget,
  selectBudgetProgress,
  selectIsOverBudget,
  selectExpensesByCategory,
} from "./budgetSlice"

const createState = (budget = 500000, expenses = []) => ({
  budget: {
    totalBudget: budget,
    expenses,
  },
})

describe("Budget Slice", () => {
  it("should return the initial state", () => {
    const state = budgetReducer(undefined, { type: "unknown" })

    expect(state.totalBudget).toBe(500000)
    expect(state.expenses).toEqual([])
  })

  it("should update the total budget", () => {
    const state = budgetReducer(
      undefined,
      budgetUpdated(800000)
    )

    expect(state.totalBudget).toBe(800000)
  })

  it("should not accept invalid budget values", () => {
    const initialState = budgetReducer(undefined, { type: "init" })

    const invalidValues = [-100, NaN, Infinity, "invalid"]

    invalidValues.forEach((value) => {
      const state = budgetReducer(
        initialState,
        budgetUpdated(value)
      )

      expect(state.totalBudget).toBe(500000)
    })
  })

  it("should add an expense", () => {
    const state = budgetReducer(
      undefined,
      expenseAdded({
        title: "Transport",
        amount: 20000,
        category: "Transport",
      })
    )

    expect(state.expenses).toHaveLength(1)
    expect(state.expenses[0].amount).toBe(20000)
  })

  it("should reject an expense with a negative amount", () => {
    expect(() =>
      expenseAdded({
        title: "Transport",
        amount: -20000,
        category: "Transport",
      })
    ).toThrow()
  })

  it("should reject an expense with an invalid amount", () => {
    expect(() =>
      expenseAdded({
        title: "Transport",
        amount: "invalid",
        category: "Transport",
      })
    ).toThrow()
  })

  it("should reject an expense without a title", () => {
    expect(() =>
      expenseAdded({
        title: " ",
        amount: 20000,
        category: "Transport",
      })
    ).toThrow()
  })

  it("should remove an expense", () => {
    const initial = budgetReducer(
      undefined,
      expenseAdded({
        title: "Food",
        amount: 15000,
        category: "Food",
      })
    )

    const id = initial.expenses[0].id

    const state = budgetReducer(
      initial,
      expenseRemoved(id)
    )

    expect(state.expenses).toHaveLength(0)
  })

  it("should update an expense", () => {
    const initial = budgetReducer(
      undefined,
      expenseAdded({
        title: "Food",
        amount: 15000,
        category: "Food",
      })
    )

    const id = initial.expenses[0].id

    const state = budgetReducer(
      initial,
      expenseUpdated({
        id,
        title: "Lunch",
        amount: 25000,
        category: "Food",
      })
    )

    expect(state.expenses[0].title).toBe("Lunch")
    expect(state.expenses[0].amount).toBe(25000)
  })

  it("should ignore an invalid expense update", () => {
    const initial = budgetReducer(
      undefined,
      expenseAdded({
        title: "Food",
        amount: 15000,
        category: "Food",
      })
    )

    const id = initial.expenses[0].id

    const state = budgetReducer(
      initial,
      expenseUpdated({
        id,
        title: "Lunch",
        amount: -5000,
        category: "Food",
      })
    )

    expect(state.expenses[0].title).toBe("Food")
    expect(state.expenses[0].amount).toBe(15000)
  })

  it("should calculate total spent", () => {
    const state = createState(500000, [
      { amount: 20000, category: "Food" },
      { amount: 30000, category: "Transport" },
    ])

    expect(selectTotalSpent(state)).toBe(50000)
  })

  it("should calculate remaining budget", () => {
    const state = createState(500000, [
      { amount: 100000, category: "Food" },
    ])

    expect(selectRemainingBudget(state)).toBe(400000)
  })

  it("should calculate budget progress", () => {
    const state = createState(500000, [
      { amount: 250000, category: "Food" },
    ])

    expect(selectBudgetProgress(state)).toBe(50)
  })

  it("should detect when budget is exceeded", () => {
    const state = createState(500000, [
      { amount: 600000, category: "Food" },
    ])

    expect(selectIsOverBudget(state)).toBe(true)
  })

  it("should group expenses by category", () => {
    const state = createState(500000, [
      { amount: 10000, category: "Food" },
      { amount: 15000, category: "Food" },
      { amount: 20000, category: "Transport" },
    ])

    expect(selectExpensesByCategory(state)).toEqual({
      Food: 25000,
      Transport: 20000,
    })
  })

  it("should reset the budget", () => {
    const state = budgetReducer(
      undefined,
      budgetReset()
    )

    expect(state.totalBudget).toBe(500000)
    expect(state.expenses).toEqual([])
  })
})
