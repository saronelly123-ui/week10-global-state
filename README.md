# Rwanda Explorer Trips

A React-based trip planning application that helps users explore destinations in Rwanda, build travel itineraries, manage budgets, and make simulated bookings.

## Project Overview

Rwanda Explorer Trips is a global state management project developed as part of the Advanced Frontend Web Development course.

The application demonstrates how different state management tools can work together in a React application. It uses Redux Toolkit for shared application state, React Context for authentication and preferences, and TanStack Query for fetching destination data.

## Features

### 1. Destinations
- Browse Rwanda travel destinations.
- Search destinations by name.
- Filter destinations by category.
- Synchronize search and category filters with URL search parameters.
- Display loading, error, and empty states.

### 2. Itinerary Management
- Organize activities into different travel days.
- Add and remove activities.
- Move activities between days.
- Reorder activities.
- Add notes to activities.
- Add new itinerary days.

### 3. Budget Management
- Set and update the total travel budget.
- Add, edit, and remove expenses.
- Calculate total spending.
- Display remaining budget.
- Track budget progress.
- Show an over-budget warning.
- Group expenses by category.

### 4. Booking and Checkout
- Simulate a booking process using Redux Toolkit `createAsyncThunk`.
- Display loading, success, and failure states.
- Simulate booking delays and possible failures.
- Maintain booking history.
- Clear itinerary activities after a successful booking.

### 5. Authentication
- Simulated login and logout.
- Display the logged-in user.
- Reset relevant application state when the user logs out.

### 6. Preferences
- Switch between light and dark themes.
- Change currency between RWF and USD.
- Format amounts according to the selected currency.
- Save preferences in localStorage.

### 7. State Persistence
- Persist itinerary and budget data in localStorage.
- Restore saved data after refreshing the application.
- Keep booking and authentication state out of Redux persistence.

## Technologies Used

- React 19
- Vite
- JavaScript
- Tailwind CSS v4
- Redux Toolkit
- React Redux
- React Context API
- TanStack Query
- React Router
- Lucide React
- Vitest
- React Testing Library
- Browser localStorage

## State Management Architecture

| Tool | Responsibility |
|---|---|
| Redux Toolkit | Itinerary, budget, and booking state |
| React Context API | Authentication and user preferences |
| TanStack Query | Destination data fetching and caching |
| React Router | Application routing and URL search parameters |
| localStorage | Persisting selected application data |

### Redux State Flow

1. A component dispatches an action.
2. Redux Toolkit processes the action through a reducer.
3. The store updates the application state.
4. Selectors read the required state.
5. React components update when relevant state changes.

### Cross-Slice State Management

- Successful booking clears itinerary activities.
- User logout resets itinerary and booking state.

## Installation and Setup

### Prerequisites

Make sure you have installed:
- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/saronelly123-ui/week10-global-state.git



## Live Demo

The application is deployed on Vercel.

**Live Website:** https://week10-global-state-two.vercel.app




## Project Demo Video

Watch the demonstration of Rwanda Explorer Trips:

[Watch Project Demo Video](https://drive.google.com/file/d/1G1jsARl4zmUaMTa4RL4WTZd3Dr5tO5LS/view?usp=sharing)

```

### 2. Navigate to the project folder

```bash
cd week10-global-state
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the application for production |
| `npm run preview` | Previews the production build |
| `npm run test` | Runs the test suite |
| `npm run test:watch` | Runs tests in watch mode |
| `npm run lint` | Runs ESLint |

## Testing

The project uses Vitest and React Testing Library.

Current test coverage includes:
- Itinerary reducers and actions.
- Budget reducers and selectors.
- Booking asynchronous states.
- Test environment setup.

Run the tests:

```bash
npm run test
```

Build the project:

```bash
npm run build
```

## Project Structure

```text
week10-global-state/
├── public/
│   └── data/
│       └── destinations.json
├── src/
│   ├── app/
│   │   └── store.js
│   ├── components/
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── PreferencesContext.jsx
│   ├── features/
│   │   ├── auth/
│   │   ├── booking/
│   │   ├── budget/
│   │   ├── destinations/
│   │   ├── itinerary/
│   │   └── preferences/
│   ├── hooks/
│   ├── test/
│   ├── utils/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Important Notes

- This is an educational project.
- Authentication and booking are simulated.
- Destination information is provided through a local JSON data file.
- Currency conversion uses a fixed demonstration exchange rate of 1 USD = 1,400 RWF.
- Destination costs are demonstration estimates and should not be treated as confirmed travel prices.

## Learning Objectives

This project demonstrates practical understanding of:

- Global state management with Redux Toolkit.
- Asynchronous operations with `createAsyncThunk`.
- Derived state using Redux selectors.
- Memoized selectors with `createSelector`.
- Cross-slice state updates using `extraReducers`.
- React Context API.
- Server-state management using TanStack Query.
- State persistence using localStorage.
- Unit testing with Vitest.

## Author

Developed as part of the Advanced Frontend Web Development course.

## License

This project is created for educational purposes.