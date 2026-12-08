
const DESTINATIONS_URL = "/data/destinations.json"

export async function fetchDestinations() {
  const response = await fetch(DESTINATIONS_URL)

  if (!response.ok) {
    throw new Error("Failed to fetch destinations")
  }

  return response.json()
}
