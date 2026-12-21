/**
 * Tests of PartsStore: loading, filtering, paging and error handling.
 */
import mockAxios from 'jest-mock-axios';
import { runInAction } from 'mobx';

import { mockResponse, respondTo, failRequest } from '../../testUtils/mockResponse';
import { AppParamsStore } from '../AppParamsStore';
import { PartsStore } from '../PartsStore';

import { categories, partsPage } from './data';

describe('PartsStore', () => {
	let store: PartsStore;

	beforeEach(() => {
		store = new PartsStore(new AppParamsStore());
	});

	afterEach(() => {
		mockAxios.reset();
	});

	it('loads a page of parts', async () => {
		const loading = store.loadParts();
		expect(store.loading).toBe(true);

		mockAxios.mockResponse(mockResponse(partsPage));
		await loading;

		expect(store.loading).toBe(false);
		expect(store.parts).toHaveLength(2);
		expect(store.totalElements).toBe(42);
		expect(store.totalPages).toBe(3);
		expect(store.isEmpty).toBe(false);
	});

	it('sends filters, paging and sorting as query parameters', () => {
		runInAction(() => {
			store.category = 'belts';
			store.page = 2;
		});

		store.loadParts();

		expect(mockAxios.get).toHaveBeenCalledWith('/parts', {
			params: { category: 'belts', page: 2, size: 20, sort: 'sku,asc' }
		});
	});

	it('resets to the first page and reloads when the search changes', () => {
		runInAction(() => {
			store.page = 2;
		});

		store.setSearch('belt');

		expect(store.search).toBe('belt');
		expect(store.page).toBe(0);
		expect(mockAxios.get).toHaveBeenLastCalledWith('/parts', {
			params: { search: 'belt', page: 0, size: 20, sort: 'sku,asc' }
		});
	});

	it('resets to the first page and reloads when the category changes', () => {
		runInAction(() => {
			store.page = 1;
		});

		store.setCategory('filters');

		expect(store.page).toBe(0);
		expect(mockAxios.get).toHaveBeenLastCalledWith('/parts', {
			params: { category: 'filters', page: 0, size: 20, sort: 'sku,asc' }
		});
	});

	it('stores the backend error message when loading fails', async () => {
		const loading = store.loadParts();

		failRequest('/parts', 500, 'Unexpected error');
		await loading;

		expect(store.error).toBe('Unexpected error');
		expect(store.loading).toBe(false);
		expect(store.parts).toEqual([]);
		expect(store.isEmpty).toBe(false);
	});

	it('loads categories', async () => {
		const loading = store.loadCategories();

		respondTo('/categories', categories);
		await loading;

		expect(store.categories).toEqual(['belts', 'filters']);
	});
});
