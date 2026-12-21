/**
 * Tests of the Part route: stock with ETA, demand days, and the loading, error and empty states.
 */
import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import mockAxios from 'jest-mock-axios';
import { Route } from 'react-router-dom';

import { DataResponse, PartDetail as PartDetailData } from '../../../common/types';
import { createStores } from '../../../stores';
import { IStores } from '../../../stores/interfaces';
import { failRequest, respondTo } from '../../../testUtils/mockResponse';
import { wrapComponentInContext } from '../../../testUtils/wrapComponentInContext';
import PartDetail from '../index';

const detail = (overrides: Partial<PartDetailData> = {}): DataResponse<PartDetailData> => ({
	data: {
		id: 7,
		sku: 'BLT-0007',
		name: 'Sample belt',
		category: 'belts',
		onHand: -4,
		onOrder: 20,
		onOrderEta: '2026-12-24',
		stockUpdatedAt: '2026-12-18T08:00:00Z',
		recentDemand: [
			{ day: '2026-12-16', quantity: 3 },
			{ day: '2026-12-17', quantity: 5 }
		],
		...overrides
	}
});

describe('PartDetail route', () => {
	let stores: IStores;

	const renderPage = (): void => {
		const history = createMemoryHistory({ initialEntries: ['/parts/7'] });
		render(wrapComponentInContext(<Route path="/parts/:id" component={PartDetail} />, { stores, history }));
	};

	beforeEach(() => {
		stores = createStores();
	});

	afterEach(() => {
		mockAxios.reset();
	});

	it('shows a loading state, then stock, ETA and demand days', async () => {
		renderPage();
		expect(screen.getByTestId('part-loading')).toBeInTheDocument();
		expect(mockAxios.get).toHaveBeenCalledWith('/parts/7', { params: {} });

		respondTo('/parts/7', detail());

		await waitFor(() => expect(screen.getByTestId('part-heading')).toHaveTextContent('BLT-0007 Sample belt'));
		expect(screen.getByTestId('part-on-hand')).toHaveTextContent('-4');
		expect(screen.getByTestId('part-on-order')).toHaveTextContent('20');
		expect(screen.getByTestId('part-eta')).toHaveTextContent('2026-12-24');
		expect(screen.getAllByTestId('part-demand-table-row')).toHaveLength(2);
	});

	it('says when the ETA is unknown', async () => {
		renderPage();
		respondTo('/parts/7', detail({ onOrderEta: null }));

		await waitFor(() => expect(screen.getByTestId('part-eta')).toHaveTextContent('unknown or nothing on order'));
	});

	it('shows an empty state when there is no demand', async () => {
		renderPage();
		respondTo('/parts/7', detail({ recentDemand: [] }));

		await waitFor(() => expect(screen.getByTestId('part-demand-empty')).toBeInTheDocument());
		expect(screen.queryByTestId('part-demand-table')).not.toBeInTheDocument();
	});

	it('shows an error state when the part cannot be loaded', async () => {
		renderPage();
		failRequest('/parts/7', 404, 'Part 7 not found');

		await waitFor(() => expect(screen.getByTestId('part-error')).toHaveTextContent('Part 7 not found'));
		expect(screen.queryByTestId('part-heading')).not.toBeInTheDocument();
	});
});
