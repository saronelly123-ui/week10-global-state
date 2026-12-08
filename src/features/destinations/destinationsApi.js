
const DESTINATIONS_URL = "/data/destinations.json"

export async function fetchDestinations({ signal } = {}) {
  const response = await fetch(DESTINATIONS_URL, {
    signal,
  })

  if (!response.ok) {
    throw new Error(
      `Failed to fetch destinations: ${response.status}`
    )
  }

  return response.json()
}
