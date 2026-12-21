/**
 * Fixtures for the Parts route tests.
 */
import { DataResponse, PagedResponse, Part } from '../../../common/types';

export const firstPage: PagedResponse<Part> = {
	content: [
		{ id: 1, sku: 'FLT-0001', name: 'Sample oil filter', category: 'filters', onHand: 12, onOrder: 0 },
		{ id: 2, sku: 'BLT-0002', name: 'Sample drive belt', category: 'belts', onHand: -3, onOrder: 10 }
	],
	page: 0,
	size: 20,
	totalElements: 22,
	totalPages: 2
};

export const searchResult: PagedResponse<Part> = {
	content: [{ id: 2, sku: 'BLT-0002', name: 'Sample drive belt', category: 'belts', onHand: -3, onOrder: 10 }],
	page: 0,
	size: 20,
	totalElements: 1,
	totalPages: 1
};

export const emptyPage: PagedResponse<Part> = {
	content: [],
	page: 0,
	size: 20,
	totalElements: 0,
	totalPages: 0
};

export const categories: DataResponse<string[]> = {
	data: ['belts', 'filters']
};
