/**
 * Journey: the at-risk page lists the parts projected to run out within the chosen horizon, most urgent first,
 * and reloads the projection when the horizon changes.
 */
import { expect, test } from '@playwright/test';

test.describe('At-risk page', () => {
	test('lists at-risk parts, most urgent first, reachable from the navigation', async ({ page }) => {
		await page.goto('/parts');
		await page.getByTestId('nav-at-risk').click();

		await expect(page.getByTestId('at-risk-page')).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Parts at risk' })).toBeVisible();

		const horizon = page.getByTestId('at-risk-horizon-select');
		await expect(horizon).toBeVisible();
		await expect(horizon).toHaveValue('14');

		const total = page.getByTestId('at-risk-total');
		await expect(total).toBeVisible();
		await expect(total).toContainText(/\d+ parts at risk/);

		const rows = page.getByTestId('at-risk-table-row');
		await expect(rows.first()).toBeVisible();
		// Most urgent first: the part with negative on hand and the smallest SKU among the exhausted ones.
		await expect(rows.first()).toContainText('BLT-1133');
		await expect(rows.first()).toContainText('-12');
	});

	test('reloads the projection when the horizon changes', async ({ page }) => {
		await page.goto('/parts/at-risk');

		const total = page.getByTestId('at-risk-total');
		const rows = page.getByTestId('at-risk-table-row');
		// The seeded demand history is deterministic, so the at-risk counts are fixed.
		await expect(total).toContainText('30 parts at risk');
		await expect(rows).toHaveCount(30);

		const horizon = page.getByTestId('at-risk-horizon-select');
		await horizon.selectOption('7');
		await expect(horizon).toHaveValue('7');
		// The total and the rows update together when the new page arrives.
		await expect(total).toContainText('17 parts at risk');
		await expect(rows).toHaveCount(17);

		await horizon.selectOption('90');
		await expect(horizon).toHaveValue('90');
		await expect(total).toContainText('52 parts at risk');
		await expect(rows).toHaveCount(52);
	});

	test('lists the successor of a replaced part, never the replaced part itself', async ({ page }) => {
		await page.goto('/parts/at-risk');

		const table = page.getByTestId('at-risk-table');
		await expect(table).toBeVisible();

		// Successors of the stored replacement links are listed...
		await expect(table).toContainText('FLT-2102');
		await expect(table).toContainText('SEL-2302');
		await expect(table).toContainText('BLT-2503');

		// ...and the replaced parts themselves never are.
		await expect(table).not.toContainText('FLT-2101');
		await expect(table).not.toContainText('SEL-2301');
		await expect(table).not.toContainText('BLT-2501');
	});

	test('shows an on-order without a known arrival date without an ETA', async ({ page }) => {
		await page.goto('/parts/at-risk');

		const row = page.getByTestId('at-risk-table-row').filter({ hasText: 'BRG-1252' });
		await expect(row).toBeVisible();
		await expect(row).toContainText('50');
		await expect(row).toContainText('—');
	});
});