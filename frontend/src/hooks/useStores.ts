/**
 * Hook to read the MobX stores from StoreContext.
 */
import { useContext } from 'react';

import { IStores } from '../stores/interfaces';
import { StoreContext } from '../stores/StoreContext';

/**
 * Returns the stores provided by the nearest StoreContext.
 * @returns All application stores.
 */
export const useStores = (): IStores => useContext(StoreContext);
