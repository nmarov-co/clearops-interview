/**
 * Tests of PartDetailStore: loading, errors and ignoring a stale response.
 */
import mockAxios from 'jest-mock-axios';

import { failRequest, mockResponse } from '../../testUtils/mockResponse';
import { PartDetailStore } from '../PartDetailStore';

const detail = (id: number, sku: string): { data: Record<string, unknown> } => ({
	data: {
		id,
		sku,
		name: 'Part',
		category: 'belts',
		onHand: 1,
		onOrder: 0,
		onOrderEta: null,
		stockUpdatedAt: null,
		recentDemand: []
	}
});

describe('PartDetailStore', () => {
	let store: PartDetailStore;

	beforeEach(() => {
		store = new PartDetailStore();
	});

	afterEach(() => {
		mockAxios.reset();
	});

	it('loads a part', async () => {
		const loading = store.loadPart(3);
		expect(store.loading).toBe(true);
		mockAxios.mockResponse(mockResponse(detail(3, 'BLT-3')));
		await loading;

		expect(store.loading).toBe(false);
		expect(store.part.sku).toBe('BLT-3');
	});

	it('keeps the error message when loading fails', async () => {
		const loading = store.loadPart(3);
		failRequest('/parts/3', 404, 'Part 3 not found');
		await loading;

		expect(store.error).toBe('Part 3 not found');
		expect(store.part).toBeNull();
	});

	it('ignores a response that arrives after another part was requested', async () => {
		const first = store.loadPart(1);
		const second = store.loadPart(2);
		mockAxios.mockResponseFor({ url: '/parts/2' }, mockResponse(detail(2, 'BLT-2')));
		await second;
		mockAxios.mockResponseFor({ url: '/parts/1' }, mockResponse(detail(1, 'BLT-1')));
		await first;

		expect(store.part.sku).toBe('BLT-2');
	});
});
