/**
 * Test helper: wraps a component in the providers the app uses (store context and router).
 */
import { createMemoryHistory, MemoryHistory } from 'history';
import { ReactElement } from 'react';
import { Router } from 'react-router-dom';

import { createStores } from '../stores';
import { IStores } from '../stores/interfaces';
import { StoreContext } from '../stores/StoreContext';

/** Options of wrapComponentInContext. */
export interface WrapOptions {
	/** Stores to provide; a fresh set is created when omitted. */
	stores?: IStores;
	/** Initial route of the memory history. */
	route?: string;
	/** History to use instead of a new memory history. */
	history?: MemoryHistory;
}

/**
 * Wraps a component in StoreContext and a Router with a memory history.
 * @param component - The element under test.
 * @param options - Stores, initial route or history to use.
 * @returns The wrapped element, ready for `render`.
 */
export const wrapComponentInContext = (component: ReactElement, options: WrapOptions = {}): ReactElement => {
	const stores = options.stores ?? createStores();
	const history = options.history ?? createMemoryHistory({ initialEntries: [options.route ?? '/'] });
	return (
		<StoreContext.Provider value={stores}>
			<Router history={history}>{component}</Router>
		</StoreContext.Provider>
	);
};
