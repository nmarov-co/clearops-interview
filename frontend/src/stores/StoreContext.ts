/**
 * React context that provides the MobX stores to components.
 */
import { createContext } from 'react';

import { IStores } from './interfaces';

import { stores } from './index';

export const StoreContext = createContext<IStores>(stores);
