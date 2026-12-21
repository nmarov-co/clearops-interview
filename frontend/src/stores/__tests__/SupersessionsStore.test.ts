/**
 * Tests of SupersessionsStore: loading, grouping, truncation and error handling.
 */
import mockAxios from 'jest-mock-axios';

import { failRequest, mockResponse } from '../../testUtils/mockResponse';
import { SupersessionsStore } from '../SupersessionsStore';

import { emptyLinksPage, linksPage, truncatedPage } from './supersessionsData';

describe('SupersessionsStore', () => {
	let store: SupersessionsStore;

	beforeEach(() => {
		store = new SupersessionsStore();
	});

	afterEach(() => {
		mockAxios.reset();
	});

	it('loads the links and groups them into trees', async () => {
		const loading = store.loadSupersessions();
		expect(store.loading).toBe(true);
		expect(mockAxios.get).toHaveBeenCalledWith('/supersessions', { params: { page: 0, size: 100 } });

		mockAxios.mockResponse(mockResponse(linksPage));
		await loading;

		expect(store.loading).toBe(false);
		expect(store.links).toHaveLength(2);
		expect(store.trees).toHaveLength(1);
		expect(store.isEmpty).toBe(false);
		expect(store.isTruncated).toBe(false);
	});

	it('reports when the backend holds more links than were loaded', async () => {
		const loading = store.loadSupersessions();
		mockAxios.mockResponse(mockResponse(truncatedPage));
		await loading;

		expect(store.isTruncated).toBe(true);
	});

	it('is empty when there are no links', async () => {
		const loading = store.loadSupersessions();
		mockAxios.mockResponse(mockResponse(emptyLinksPage));
		await loading;

		expect(store.isEmpty).toBe(true);
		expect(store.trees).toEqual([]);
	});

	it('keeps the error message and no links when loading fails', async () => {
		const loading = store.loadSupersessions();
		failRequest('/supersessions', 500, 'Unexpected error');
		await loading;

		expect(store.error).toBe('Unexpected error');
		expect(store.links).toEqual([]);
		expect(store.isEmpty).toBe(false);
	});
});
