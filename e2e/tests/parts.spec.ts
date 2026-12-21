/**
 * Smoke test: the parts page lists parts and filters them by a search term.
 */
import { expect, test } from '@playwright/test';

test.describe('Parts page', () => {
	test('lists parts and finds parts by search term', async ({ page }) => {
		await page.goto('/parts');

		const rows = page.getByTestId('parts-table-row');
		await expect(rows.first()).toBeVisible();
		await expect(page.getByTestId('pagination-info')).toBeVisible();

		await page.getByTestId('parts-search-input').fill('filter');

		await expect(page.getByTestId('pagination-info')).toBeHidden();
		const count = await rows.count();
		expect(count).toBeGreaterThan(0);
		for (let i = 0; i < count; i++) {
			await expect(rows.nth(i)).toContainText(/filter/i);
		}
	});
});
