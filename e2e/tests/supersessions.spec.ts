/**
 * Journey: the supersessions page shows the stored links as trees, reachable from the header navigation.
 */
import { expect, test } from '@playwright/test';

test.describe('Supersessions page', () => {
	test('shows chains with their stored ratios, reachable from the navigation', async ({ page }) => {
		await page.goto('/parts');
		await page.getByTestId('nav-supersessions').click();

		await expect(page.getByTestId('supersessions-page')).toBeVisible();
		const trees = page.getByTestId('supersession-tree');
		await expect(trees.first()).toBeVisible();

		const chain = trees.filter({ hasText: 'FLT-2201' });
		await expect(chain).toContainText('FLT-2202');
		await expect(chain).toContainText('FLT-2203');
		await expect(chain).toContainText('1 old : 2 new');
		await expect(chain).toContainText('1 old : 3 new');

		await expect(trees.filter({ hasText: 'SEL-2301' })).toContainText('2 old : 1 new');
		await expect(trees.filter({ hasText: 'BLT-2401' })).toContainText('replaces BLT-2402');
	});
});
