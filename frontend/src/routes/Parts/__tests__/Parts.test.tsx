/**
 * Tests of the Parts route: table, filters, pagination and the loading, error and empty states.
 */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import mockAxios from 'jest-mock-axios';

import { createStores } from '../../../stores';
import { IStores } from '../../../stores/interfaces';
import { failRequest, respondTo } from '../../../testUtils/mockResponse';
import { wrapComponentInContext } from '../../../testUtils/wrapComponentInContext';
import Parts from '../index';

import { categories, emptyPage, firstPage, searchResult } from './data';

describe('Parts route', () => {
	let stores: IStores;

	const renderParts = (): void => {
		render(wrapComponentInContext(<Parts />, { stores, route: '/parts' }));
	};

	beforeEach(() => {
		stores = createStores();
	});

	afterEach(() => {
		mockAxios.reset();
	});

	it('shows a loading state, then the parts with their stock', async () => {
		renderParts();
		expect(screen.getByTestId('parts-loading')).toBeInTheDocument();

		respondTo('/categories', categories);
		respondTo('/parts', firstPage);

		await waitFor(() => expect(screen.getAllByTestId('parts-table-row')).toHaveLength(2));
		expect(screen.queryByTestId('parts-loading')).not.toBeInTheDocument();
		const firstRow = screen.getAllByTestId('parts-table-row')[0];
		expect(within(firstRow).getByText('FLT-0001')).toBeInTheDocument();
		expect(within(firstRow).getByText('Sample oil filter')).toBeInTheDocument();
		expect(screen.getByTestId('parts-total')).toHaveTextContent('22 parts');
	});

	it('offers all categories in the category filter', async () => {
		renderParts();
		respondTo('/categories', categories);
		respondTo('/parts', firstPage);

		await waitFor(() => expect(screen.getByRole('option', { name: 'belts' })).toBeInTheDocument());
		expect(screen.getByRole('option', { name: 'All categories' })).toBeInTheDocument();
	});

	it('searches by the typed term', async () => {
		renderParts();
		respondTo('/categories', categories);
		respondTo('/parts', firstPage);
		await waitFor(() => expect(screen.getAllByTestId('parts-table-row')).toHaveLength(2));

		fireEvent.change(screen.getByTestId('parts-search-input'), { target: { value: 'belt' } });
		expect(mockAxios.get).toHaveBeenLastCalledWith('/parts', {
			params: { search: 'belt', page: 0, size: 20, sort: 'sku,asc' }
		});
		mockAxios.mockResponse({ data: searchResult });

		await waitFor(() => expect(screen.getAllByTestId('parts-table-row')).toHaveLength(1));
		expect(screen.getByText('BLT-0002')).toBeInTheDocument();
	});

	it('filters by category', async () => {
		renderParts();
		respondTo('/categories', categories);
		respondTo('/parts', firstPage);
		await waitFor(() => expect(screen.getByRole('option', { name: 'belts' })).toBeInTheDocument());

		fireEvent.change(screen.getByTestId('parts-category-select'), { target: { value: 'belts' } });

		expect(mockAxios.get).toHaveBeenLastCalledWith('/parts', {
			params: { category: 'belts', page: 0, size: 20, sort: 'sku,asc' }
		});
	});

	it('loads the next page', async () => {
		renderParts();
		respondTo('/categories', categories);
		respondTo('/parts', firstPage);
		await waitFor(() => expect(screen.getByTestId('pagination-info')).toHaveTextContent('Page 1 of 2'));

		fireEvent.click(screen.getByTestId('pagination-next'));

		expect(mockAxios.get).toHaveBeenLastCalledWith('/parts', { params: { page: 1, size: 20, sort: 'sku,asc' } });
	});

	it('shows an empty state when nothing matches', async () => {
		renderParts();
		respondTo('/categories', categories);
		respondTo('/parts', emptyPage);

		await waitFor(() => expect(screen.getByTestId('parts-empty')).toBeInTheDocument());
		expect(screen.queryByTestId('parts-table')).not.toBeInTheDocument();
	});

	it('shows an error state when loading fails', async () => {
		renderParts();
		respondTo('/categories', categories);
		failRequest('/parts', 500, 'Unexpected error');

		await waitFor(() => expect(screen.getByTestId('parts-error')).toBeInTheDocument());
		expect(screen.getByTestId('parts-error')).toHaveTextContent('Could not load parts: Unexpected error');
	});
});
