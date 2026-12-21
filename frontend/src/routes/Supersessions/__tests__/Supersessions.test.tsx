/**
 * Tests of the Supersessions route: trees, ratios, and the loading, error, empty and truncated states.
 */
import { render, screen, waitFor, within } from '@testing-library/react';
import mockAxios from 'jest-mock-axios';

import { createStores } from '../../../stores';
import { emptyLinksPage, linksPage, truncatedPage } from '../../../stores/__tests__/supersessionsData';
import { IStores } from '../../../stores/interfaces';
import { failRequest, respondTo } from '../../../testUtils/mockResponse';
import { wrapComponentInContext } from '../../../testUtils/wrapComponentInContext';
import Supersessions from '../index';

describe('Supersessions route', () => {
	let stores: IStores;

	const renderPage = (): void => {
		render(wrapComponentInContext(<Supersessions />, { stores, route: '/supersessions' }));
	};

	beforeEach(() => {
		stores = createStores();
	});

	afterEach(() => {
		mockAxios.reset();
	});

	it('shows a loading state, then the chain with the stored ratios', async () => {
		renderPage();
		expect(screen.getByTestId('supersessions-loading')).toBeInTheDocument();

		respondTo('/supersessions', linksPage);

		await waitFor(() => expect(screen.getAllByTestId('supersession-node')).toHaveLength(3));
		expect(screen.queryByTestId('supersessions-loading')).not.toBeInTheDocument();
		expect(screen.getByTestId('supersessions-total')).toHaveTextContent('2 links in 1 groups');
		const nodes = screen.getAllByTestId('supersession-node');
		expect(within(nodes[0]).getAllByTestId('supersession-node-sku')[0]).toHaveTextContent('FLT-1');
		const links = screen.getAllByTestId('supersession-node-link');
		expect(links[0]).toHaveTextContent('replaces FLT-1 from 2026-11-01, 2 old : 1 new, replacement');
		expect(links[1]).toHaveTextContent('replaces FLT-2 from 2026-11-01, 1 old : 1 new, replacement');
	});

	it('says when only part of the links is shown', async () => {
		renderPage();
		respondTo('/supersessions', truncatedPage);

		await waitFor(() => expect(screen.getByTestId('supersessions-truncated')).toHaveTextContent('first 2 of 250'));
	});

	it('shows an empty state when there are no links', async () => {
		renderPage();
		respondTo('/supersessions', emptyLinksPage);

		await waitFor(() => expect(screen.getByTestId('supersessions-empty')).toBeInTheDocument());
		expect(screen.queryByTestId('supersession-tree')).not.toBeInTheDocument();
	});

	it('shows an error state when loading fails', async () => {
		renderPage();
		failRequest('/supersessions', 500, 'Unexpected error');

		await waitFor(() => expect(screen.getByTestId('supersessions-error')).toBeInTheDocument());
		expect(screen.getByTestId('supersessions-error')).toHaveTextContent(
			'Could not load supersessions: Unexpected error'
		);
	});
});
