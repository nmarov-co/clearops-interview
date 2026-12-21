/**
 * Tests of the At-risk route: the horizon selector, the table, and the loading, error and empty states.
 */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import mockAxios from 'jest-mock-axios';

import { createStores } from '../../../stores';
import { atRiskPage, emptyAtRiskPage } from '../../../stores/__tests__/atRiskData';
import { IStores } from '../../../stores/interfaces';
import { failRequest, respondTo } from '../../../testUtils/mockResponse';
import { wrapComponentInContext } from '../../../testUtils/wrapComponentInContext';
import AtRisk from '../index';

describe('At-risk route', () => {
	let stores: IStores;

	const renderPage = (): void => {
		render(wrapComponentInContext(<AtRisk />, { stores, route: '/parts/at-risk' }));
	};

	beforeEach(() => {
		stores = createStores();
	});

	afterEach(() => {
		mockAxios.reset();
	});

	it('shows a loading state, then the at-risk parts with their stock', async () => {
		renderPage();
		expect(screen.getByTestId('at-risk-loading')).toBeInTheDocument();

		respondTo('/parts/at-risk', atRiskPage);

		await waitFor(() => expect(screen.getAllByTestId('at-risk-table-row')).toHaveLength(2));
		expect(screen.queryByTestId('at-risk-loading')).not.toBeInTheDocument();
		expect(screen.getByTestId('at-risk-total')).toHaveTextContent('2 parts at risk');
		expect(screen.getByTestId('at-risk-horizon-select')).toHaveValue('14');

		const firstRow = screen.getAllByTestId('at-risk-table-row')[0];
		expect(within(firstRow).getByText('FLT-1007')).toBeInTheDocument();
		expect(within(firstRow).getByText('Oil filter element')).toBeInTheDocument();
		expect(within(firstRow).getByText('filters')).toBeInTheDocument();
		expect(within(firstRow).getByText('80')).toBeInTheDocument();
		// An on-order without a known arrival date is shown as an em dash, never as a blank cell.
		expect(within(firstRow).getByText('—')).toBeInTheDocument();
	});

	it('reloads with the selected horizon', async () => {
		renderPage();
		respondTo('/parts/at-risk', atRiskPage);
		await waitFor(() => expect(screen.getAllByTestId('at-risk-table-row')).toHaveLength(2));

		fireEvent.change(screen.getByTestId('at-risk-horizon-select'), { target: { value: '30' } });

		await waitFor(() =>
			expect(mockAxios.get).toHaveBeenLastCalledWith('/parts/at-risk', { params: { days: 30, page: 0, size: 100 } })
		);
		expect(screen.getByTestId('at-risk-horizon-select')).toHaveValue('30');
	});

	it('shows an empty state when no parts are at risk', async () => {
		renderPage();
		respondTo('/parts/at-risk', emptyAtRiskPage);

		await waitFor(() => expect(screen.getByTestId('at-risk-empty')).toBeInTheDocument());
		expect(screen.queryByTestId('at-risk-table')).not.toBeInTheDocument();
	});

	it('shows an error state when loading fails', async () => {
		renderPage();
		failRequest('/parts/at-risk', 500, 'Unexpected error');

		await waitFor(() => expect(screen.getByTestId('at-risk-error')).toBeInTheDocument());
		expect(screen.getByTestId('at-risk-error')).toHaveTextContent('Could not load at-risk parts: Unexpected error');
	});
});