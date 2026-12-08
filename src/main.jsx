
import React from "react"
import ReactDOM from "react-dom/client"
import { Provider } from "react-redux"
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query"
import { BrowserRouter } from "react-router-dom"

import { store } from "./app/store"
import { AuthProvider } from "./context/AuthContext"
import { PreferencesProvider } from "./context/PreferencesContext"

import App from "./App"
import "./index.css"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <PreferencesProvider>
              <App />
            </PreferencesProvider>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  </React.StrictMode>
)
