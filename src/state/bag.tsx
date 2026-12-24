import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Dropoff } from '@/lib/api';
import { load, save } from '@/lib/storage';
import { priceBag, ridesFor, type Bag, type Order, type Ride } from './pricing';

type BagState = {
  order: Order;
  ride: Ride;
  setRide: (ride: Ride) => void;
  dropoff: Dropoff | null;
  setDropoff: (d: Dropoff) => void;
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const BagContext = createContext<BagState | null>(null);

export function BagProvider({ children }: { children: ReactNode }) {
  const [bag, setBag] = useState<Bag>({});
  const [picked, setRide] = useState<Ride>('Scooter');

  const [dropoff, setDropoff] = useState<Dropoff | null>(null);
  const ready = useRef(false);

  // The bag survives closing the app
  useEffect(() => {
    load('bag')
      .then((saved) => {
        if (!saved) return;
        const b = JSON.parse(saved);
        setBag(b.bag ?? {});
        setRide(b.ride ?? 'Scooter');
        setDropoff(b.dropoff ?? null);
      })
      .catch(() => {})
      .finally(() => { ready.current = true; });
  }, []);
  useEffect(() => {
    if (ready.current) save('bag', JSON.stringify({ bag, ride: picked, dropoff })).catch(() => {});
  }, [bag, picked, dropoff]);

  const value = useMemo<BagState>(() => {
    const order = priceBag(bag);
    const allowed = ridesFor(order.count);
    // If the picked ride is not offered at this size, fall back to the first one that is.
    const ride = allowed.some((r) => r.name === picked) ? picked : allowed[0].name;
    return {
      order,
      ride,
      setRide,
      dropoff,
      setDropoff,
      add: (id) => setBag((b) => ({ ...b, [id]: (b[id] ?? 0) + 1 })),
      remove: (id) => setBag((b) => ({ ...b, [id]: Math.max(0, (b[id] ?? 0) - 1) })),
      clear: () => setBag({}),
    };
  }, [bag, picked, dropoff]);

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag() {
  const value = useContext(BagContext);
  if (!value) throw new Error('useBag must be used inside BagProvider');
  return value;
}
