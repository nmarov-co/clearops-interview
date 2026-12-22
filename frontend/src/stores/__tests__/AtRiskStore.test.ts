/**
 * Tests of AtRiskStore: loading, horizon changes, empty and error handling.
 */
import mockAxios from 'jest-mock-axios';

import { failRequest, mockResponse } from '../../testUtils/mockResponse';
import { AtRiskStore } from '../AtRiskStore';

import { atRiskPage, emptyAtRiskPage, truncatedPage } from './atRiskData';

describe('AtRiskStore', () => {
	let store: AtRiskStore;

	beforeEach(() => {
		store = new AtRiskStore();
	});

	afterEach(() => {
		mockAxios.reset();
	});

	it('loads the parts at risk, most urgent first', async () => {
		const loading = store.loadAtRiskParts();
		expect(store.loading).toBe(true);
		expect(mockAxios.get).toHaveBeenCalledWith('/parts/at-risk', { params: { days: 14, page: 0, size: 100 } });

		mockAxios.mockResponse(mockResponse(atRiskPage));
		await loading;

		expect(store.loading).toBe(false);
		expect(store.parts).toHaveLength(2);
		expect(store.totalElements).toBe(2);
		expect(store.isEmpty).toBe(false);
		expect(store.horizonDays).toBe(14);
	});

	it('asks the backend for the requested horizon and page size', async () => {
		const loading = store.loadAtRiskParts();
		mockAxios.mockResponse(mockResponse(atRiskPage));
		await loading;

		store.setHorizonDays(30);
		expect(mockAxios.get).toHaveBeenLastCalledWith('/parts/at-risk', { params: { days: 30, page: 0, size: 100 } });
	});

	it('clamps the horizon to the range the backend serves', async () => {
		const loading = store.loadAtRiskParts();
		mockAxios.mockResponse(mockResponse(atRiskPage));
		await loading;

		store.setHorizonDays(0);
		expect(store.horizonDays).toBe(1);
		store.setHorizonDays(120);
		expect(store.horizonDays).toBe(90);
	});

	it('reports when the backend holds more parts at risk than were loaded', async () => {
		const loading = store.loadAtRiskParts();
		mockAxios.mockResponse(mockResponse(truncatedPage));
		await loading;

		expect(store.totalElements).toBe(250);
		expect(store.parts).toHaveLength(2);
	});

	it('is empty when there are no parts at risk', async () => {
		const loading = store.loadAtRiskParts();
		mockAxios.mockResponse(mockResponse(emptyAtRiskPage));
		await loading;

		expect(store.isEmpty).toBe(true);
		expect(store.parts).toEqual([]);
	});

	it('keeps the error message and no parts when loading fails', async () => {
		const loading = store.loadAtRiskParts();
		failRequest('/parts/at-risk', 500, 'Unexpected error');
		await loading;

		expect(store.error).toBe('Unexpected error');
		expect(store.parts).toEqual([]);
		expect(store.isEmpty).toBe(false);
	});
});