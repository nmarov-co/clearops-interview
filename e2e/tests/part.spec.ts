/**
 * Journey: from the parts list to the page of one part, which shows stock, on-order ETA and demand days.
 */
import { expect, test } from '@playwright/test';

test.describe('Part page', () => {
	test('opens a part from the list and shows its stock, ETA and demand', async ({ page }) => {
		await page.goto('/parts');
		await page.getByTestId('parts-search-input').fill('BLT-1133');
		await page.getByTestId('part-link').filter({ hasText: 'BLT-1133' }).click();

		await expect(page.getByTestId('part-page')).toBeVisible();
		await expect(page.getByTestId('part-heading')).toContainText('BLT-1133');
		await expect(page.getByTestId('part-on-hand')).toHaveText('-12');
		await expect(page.getByTestId('part-on-order')).toHaveText('20');
		await expect(page.getByTestId('part-eta')).toHaveText(/^\d{4}-\d{2}-\d{2}$/);
		await expect(page.getByTestId('part-demand-table-row').first()).toBeVisible();

		await page.getByTestId('part-back').click();
		await expect(page.getByTestId('parts-page')).toBeVisible();
	});
});
