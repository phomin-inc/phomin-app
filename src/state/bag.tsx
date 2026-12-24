import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { priceBag, ridesFor, type Bag, type Order, type Ride } from './pricing';

type BagState = {
  order: Order;
  ride: Ride;
  setRide: (ride: Ride) => void;
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const BagContext = createContext<BagState | null>(null);

export function BagProvider({ children }: { children: ReactNode }) {
  const [bag, setBag] = useState<Bag>({});
  const [picked, setRide] = useState<Ride>('Scooter');

  const value = useMemo<BagState>(() => {
    const order = priceBag(bag);
    const allowed = ridesFor(order.count);
    // If the picked ride is not offered at this size, fall back to the first one that is.
    const ride = allowed.some((r) => r.name === picked) ? picked : allowed[0].name;
    return {
      order,
      ride,
      setRide,
      add: (id) => setBag((b) => ({ ...b, [id]: (b[id] ?? 0) + 1 })),
      remove: (id) => setBag((b) => ({ ...b, [id]: Math.max(0, (b[id] ?? 0) - 1) })),
      clear: () => setBag({}),
    };
  }, [bag, picked]);

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag() {
  const value = useContext(BagContext);
  if (!value) throw new Error('useBag must be used inside BagProvider');
  return value;
}
