/**
 * Fixtures for the at-risk store and route tests.
 */
import { AtRiskPart, PagedResponse } from '../../common/types';

/**
 * Builds an at-risk part with defaults for everything a test does not care about.
 * @param partId - Part id.
 * @param sku - Stock keeping unit.
 * @param overrides - Fields to override.
 * @returns An at-risk part.
 */
export const atRiskPart = (partId: number, sku: string, overrides: Partial<AtRiskPart> = {}): AtRiskPart => ({
	partId,
	sku,
	name: sku,
	category: 'filters',
	onHand: 10,
	onOrder: 0,
	onOrderEta: null,
	avgDailyDemand: 2,
	daysRemaining: 5,
	horizonDays: 14,
	...overrides
});

/** Two parts at risk, most urgent first, in backend order. */
export const atRiskPage: PagedResponse<AtRiskPart> = {
	content: [
		atRiskPart(1, 'FLT-1007', {
			name: 'Oil filter element',
			category: 'filters',
			onHand: 240,
			onOrder: 0,
			avgDailyDemand: 3,
			daysRemaining: 80
		}),
		atRiskPart(2, 'BLT-1098', {
			name: 'V-belt 13x1250',
			category: 'belts',
			onHand: 15,
			onOrder: 0,
			avgDailyDemand: 6,
			daysRemaining: 2
		})
	],
	page: 0,
	size: 100,
	totalElements: 2,
	totalPages: 1
};

/** When only some parts are at risk within the horizon. */
export const truncatedPage: PagedResponse<AtRiskPart> = { ...atRiskPage, totalElements: 250, totalPages: 3 };

/** When nothing is at risk within the horizon. */
export const emptyAtRiskPage: PagedResponse<AtRiskPart> = {
	content: [],
	page: 0,
	size: 100,
	totalElements: 0,
	totalPages: 0
};