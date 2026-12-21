/**
 * Fixtures for store tests.
 */
import { DataResponse, PagedResponse, Part } from '../../common/types';

export const partsPage: PagedResponse<Part> = {
	content: [
		{ id: 1, sku: 'FLT-0001', name: 'Sample oil filter', category: 'filters', onHand: 12, onOrder: 0 },
		{ id: 2, sku: 'BLT-0002', name: 'Sample drive belt', category: 'belts', onHand: -3, onOrder: 10 }
	],
	page: 0,
	size: 20,
	totalElements: 42,
	totalPages: 3
};

export const categories: DataResponse<string[]> = {
	data: ['belts', 'filters']
};
