
import { useState } from "react"
import { useAuth } from "../hooks/useAuth"

function AuthPanel() {
  const [name, setName] = useState("")
  const { user, isAuthenticated, login, logout } = useAuth()

  function handleLogin(event) {
    event.preventDefault()

    const trimmedName = name.trim()

    if (!trimmedName) return

    login({
      id: crypto.randomUUID(),
      name: trimmedName,
    })

    setName("")
  }

  if (isAuthenticated) {
    return (
      <div className="flex items-center gap-3 rounded-xl border p-4">
        <div>
          <p className="text-sm text-gray-500">Logged in as</p>
          <p className="font-semibold">{user.name}</p>
        </div>

        <button
          onClick={logout}
          className="ml-auto rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
          Logout
        </button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleLogin}
      className="flex flex-wrap items-center gap-3 rounded-xl border p-4"
    >
      <input
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Enter your name"
        className="min-w-0 flex-1 rounded-lg border px-3 py-2"
        required
      />

      <button
        type="submit"
        className="rounded-lg bg-cyan-600 px-5 py-2 text-white hover:bg-cyan-700"
      >
        Login
      </button>
    </form>
  )
}

export default AuthPanel
