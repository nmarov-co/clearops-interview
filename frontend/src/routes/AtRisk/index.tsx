/**
 * At-risk route: lists the parts projected to run out within the horizon, most urgent first, with the horizon as a
 * selector, and loading, error and empty states.
 */
import { observer } from 'mobx-react';
import React, { useCallback, useEffect, useMemo } from 'react';

import { AtRiskPart } from '../../common/types';
import Select, { SelectOption } from '../../common/ui/Select';
import Table, { TableColumn } from '../../common/ui/Table';
import { t, tt } from '../../config/base';
import { useStores } from '../../hooks/useStores';

import importedStyles from './AtRisk.module.less';

const styles: Styles = importedStyles;

/** Horizon choices offered to the planner, in days. */
const HORIZON_CHOICES = [7, 14, 30, 60, 90];

const AtRisk: React.FC = () => {
	const { atRisk } = useStores();

	useEffect(() => {
		atRisk.loadAtRiskParts();
	}, [atRisk]);

	const horizonOptions = useMemo<SelectOption[]>(
		() => HORIZON_CHOICES.map((days) => ({ value: String(days), label: tt('{days} days', 'at-risk.horizon', { days }) })),
		[]
	);

	const columns = useMemo<TableColumn<AtRiskPart>[]>(
		() => [
			{ key: 'sku', header: t('SKU', 'at-risk.table') },
			{ key: 'name', header: t('Name', 'at-risk.table') },
			{ key: 'category', header: t('Category', 'at-risk.table'), render: (part) => t(part.category, 'parts.category') },
			{ key: 'onHand', header: t('On hand', 'at-risk.table'), align: 'right' },
			{ key: 'onOrder', header: t('On order', 'at-risk.table'), align: 'right' },
			{
				key: 'onOrderEta',
				header: t('On-order ETA', 'at-risk.table'),
				render: (part) => part.onOrderEta ?? t('—', 'at-risk.table')
			},
			{ key: 'avgDailyDemand', header: t('Avg daily demand', 'at-risk.table'), align: 'right' },
			{
				key: 'daysRemaining',
				header: t('Days remaining', 'at-risk.table'),
				align: 'right',
				render: (part) =>
					<span className={part.daysRemaining <= 0 ? styles.negative : undefined}>{part.daysRemaining}</span>
			}
		],
		[]
	);

	/**
	 * Applies a new horizon to the projection and reloads the list.
	 * @param value - The selected horizon in days, as a string.
	 * @returns Nothing.
	 */
	const handleHorizonChange = useCallback((value: string): void => atRisk.setHorizonDays(Number(value)), [atRisk]);

	if (atRisk.error) {
		return (
			<div className={styles.error} role="alert" data-testid="at-risk-error">
				{tt('Could not load at-risk parts: {message}', 'at-risk.page', { message: atRisk.error })}
			</div>
		);
	}

	return (
		<section className={styles.atRisk} data-testid="at-risk-page">
			<h2 className={styles.heading}>{t('Parts at risk', 'at-risk.page')}</h2>
			<p className={styles.hint}>
				{t(
					'Parts expected to run out within the chosen horizon, most urgent first. On order with a known arrival date counts as arrived ' +
						'stock from that day; on order without a date never delays the projection.',
					'at-risk.page'
				)}
			</p>
			<div className={styles.controls}>
				<Select
					label={t('Horizon', 'at-risk.filters')}
					value={String(atRisk.horizonDays)}
					options={horizonOptions}
					onChange={handleHorizonChange}
					testId="at-risk-horizon-select"
				/>
			</div>
			{atRisk.loading && (
				<div className={styles.loading} data-testid="at-risk-loading">
					{t('Loading at-risk parts…', 'at-risk.page')}
				</div>
			)}
			{atRisk.isEmpty ? (
				<div className={styles.empty} data-testid="at-risk-empty">
					{t('No parts are at risk within this horizon.', 'at-risk.page')}
				</div>
			) : (
				<>
					<div className={styles.summary} data-testid="at-risk-total">
						{tt('{count} parts at risk', 'at-risk.page', { count: atRisk.totalElements })}
					</div>
					<Table columns={columns} rows={atRisk.parts} rowKey={(part) => part.partId} testId="at-risk-table" />
				</>
			)}
		</section>
	);
};

AtRisk.displayName = 'AtRisk';

export default observer(AtRisk);