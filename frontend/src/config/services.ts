/**
 * REST endpoint paths, relative to the API base URL.
 */
export const services = {
	PARTS: '/parts',
	PART: (id: number): string => `/parts/${id}`,
	CATEGORIES: '/categories',
	SUPERSESSIONS: '/supersessions',
	AT_RISK_PARTS: '/parts/at-risk'
};
