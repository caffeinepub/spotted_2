import { createContext, useContext, useEffect, useMemo } from "react";
import type { Car } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useAllCars, useInitializeCars } from "../hooks/useQueries";

interface CarsContextValue {
  carsMap: Map<string, Car>;
  carsList: Car[];
  isLoading: boolean;
}

const CarsContext = createContext<CarsContextValue>({
  carsMap: new Map(),
  carsList: [],
  isLoading: true,
});

export function CarsProvider({ children }: { children: React.ReactNode }) {
  const { data: carsList = [], isLoading } = useAllCars();
  const { isFetching: isActorFetching } = useActor();
  const initCars = useInitializeCars();

  // If we finished loading and car list is empty, seed it.
  // Wait for the actor to be ready before attempting to seed.
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally omit initCars to avoid infinite loop
  useEffect(() => {
    if (!isLoading && !isActorFetching && carsList.length === 0) {
      initCars.mutate();
    }
  }, [isLoading, isActorFetching, carsList.length]);

  const carsMap = useMemo(() => {
    const map = new Map<string, Car>();
    for (const car of carsList) {
      map.set(car.id, car);
    }
    return map;
  }, [carsList]);

  return (
    <CarsContext.Provider value={{ carsMap, carsList, isLoading }}>
      {children}
    </CarsContext.Provider>
  );
}

export function useCars() {
  return useContext(CarsContext);
}
