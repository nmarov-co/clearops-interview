/**
 * Fixtures for the supersession store and route tests.
 */
import { link } from '../../common/__tests__/data';
import { PagedResponse, Supersession } from '../../common/types';

export const linksPage: PagedResponse<Supersession> = {
	content: [link(1, 'FLT-1', 'FLT-2', { oldQuantity: 2, newQuantity: 1 }), link(2, 'FLT-2', 'FLT-3')],
	page: 0,
	size: 100,
	totalElements: 2,
	totalPages: 1
};

export const truncatedPage: PagedResponse<Supersession> = { ...linksPage, totalElements: 250, totalPages: 3 };

export const emptyLinksPage: PagedResponse<Supersession> = {
	content: [],
	page: 0,
	size: 100,
	totalElements: 0,
	totalPages: 0
};
