/**
 * Route paths and the browser history instance used by the router.
 */
import { createBrowserHistory } from 'history';

export const ROUTES = {
	PARTS: '/parts',
	PART: '/parts/:id',
	AT_RISK: '/parts/at-risk',
	SUPERSESSIONS: '/supersessions'
};

/**
 * Builds the path of a part's page.
 * @param id - Part id.
 * @returns The path, for example `/parts/5`.
 */
export const partPath = (id: number): string => `/parts/${id}`;

export const history = createBrowserHistory();
