
import { useQuery } from "@tanstack/react-query"
import { fetchDestinations } from "./destinationsApi"

export function useDestinations() {
  return useQuery({
    queryKey: ["destinations"],
    queryFn: ({ signal }) => fetchDestinations({ signal }),
  })
}
