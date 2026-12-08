
import { createContext, useState } from "react"
import { useDispatch } from "react-redux"

import { userLoggedOut } from "../features/auth/authActions"

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const dispatch = useDispatch()

  function login(userData) {
    setUser(userData)
  }

  function logout() {
    setUser(null)
    dispatch(userLoggedOut())
  }

  const value = {
    user,
    isAuthenticated: Boolean(user),
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
