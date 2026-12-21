/**
 * Part route: stock, on-order date and recent daily demand of one part.
 */
import { observer } from 'mobx-react';
import React, { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';

import { DemandPoint } from '../../common/types';
import Table, { TableColumn } from '../../common/ui/Table';
import { t, tt } from '../../config/base';
import { ROUTES } from '../../config/routes';
import { useStores } from '../../hooks/useStores';

import importedStyles from './PartDetail.module.less';

const styles: Styles = importedStyles;

/**
 * Returns the stable row key of a demand day.
 * @param point - The demand of the row.
 * @returns The day.
 */
const dayKey = (point: DemandPoint): string => point.day;

const PartDetail: React.FC = () => {
	const { partDetail } = useStores();
	const { id } = useParams<{ id: string }>();

	useEffect(() => {
		partDetail.loadPart(Number(id));
	}, [partDetail, id]);

	const columns = useMemo<TableColumn<DemandPoint>[]>(
		() => [
			{ key: 'day', header: t('Day', 'part.demand') },
			{ key: 'quantity', header: t('Units', 'part.demand'), align: 'right' }
		],
		[]
	);

	const { part } = partDetail;

	return (
		<section className={styles.part} data-testid="part-page">
			<Link to={ROUTES.PARTS} className={styles.back} data-testid="part-back">
				{t('Back to parts', 'part.page')}
			</Link>
			{partDetail.loading && (
				<div className={styles.muted} data-testid="part-loading">
					{t('Loading part…', 'part.page')}
				</div>
			)}
			{partDetail.error && (
				<div className={styles.error} role="alert" data-testid="part-error">
					{tt('Could not load the part: {message}', 'part.page', { message: partDetail.error })}
				</div>
			)}
			{part && (
				<>
					<h2 className={styles.heading} data-testid="part-heading">
						{part.sku} {part.name}
					</h2>
					<div className={styles.muted}>{t(part.category, 'parts.category')}</div>
					<dl className={styles.stock} data-testid="part-stock">
						<dt>{t('On hand', 'part.stock')}</dt>
						<dd className={part.onHand < 0 ? styles.negative : undefined} data-testid="part-on-hand">
							{part.onHand}
						</dd>
						<dt>{t('On order', 'part.stock')}</dt>
						<dd data-testid="part-on-order">{part.onOrder}</dd>
						<dt>{t('On-order ETA', 'part.stock')}</dt>
						<dd data-testid="part-eta">{part.onOrderEta ?? t('unknown or nothing on order', 'part.stock')}</dd>
						<dt>{t('Stock updated', 'part.stock')}</dt>
						<dd data-testid="part-updated">{part.stockUpdatedAt ?? '-'}</dd>
					</dl>
					<h3 className={styles.subheading}>{t('Demand, last 30 days', 'part.demand')}</h3>
					<p className={styles.muted}>
						{t('Days without a row had no demand. Superseded parts keep their own history.', 'part.demand')}
					</p>
					{part.recentDemand.length === 0 ? (
						<div className={styles.empty} data-testid="part-demand-empty">
							{t('No demand in the last 30 days.', 'part.demand')}
						</div>
					) : (
						<Table columns={columns} rows={part.recentDemand} rowKey={dayKey} testId="part-demand-table" />
					)}
				</>
			)}
		</section>
	);
};

PartDetail.displayName = 'PartDetail';

export default observer(PartDetail);
