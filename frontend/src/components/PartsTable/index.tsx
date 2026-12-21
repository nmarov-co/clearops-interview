/**
 * Parts table with loading, error and empty states and pagination.
 */
import { observer } from 'mobx-react';
import React, { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';

import { Part } from '../../common/types';
import Pagination from '../../common/ui/Pagination';
import Table, { TableColumn } from '../../common/ui/Table';
import { t, tt } from '../../config/base';
import { partPath } from '../../config/routes';
import { useStores } from '../../hooks/useStores';

import importedStyles from './PartsTable.module.less';

const styles: Styles = importedStyles;

/**
 * Returns the stable row key of a part.
 * @param part - The part of the row.
 * @returns The part id.
 */
const partKey = (part: Part): number => part.id;

const PartsTable: React.FC = () => {
	const { parts } = useStores();

	const columns = useMemo<TableColumn<Part>[]>(
		() => [
			{
				key: 'sku',
				header: t('SKU', 'parts.table'),
				render: (part) => (
					<Link to={partPath(part.id)} data-testid="part-link">
						{part.sku}
					</Link>
				)
			},
			{ key: 'name', header: t('Name', 'parts.table') },
			{ key: 'category', header: t('Category', 'parts.table'), render: (part) => t(part.category, 'parts.category') },
			{
				key: 'onHand',
				header: t('On hand', 'parts.table'),
				align: 'right',
				render: (part) => <span className={part.onHand < 0 ? styles.negative : undefined}>{part.onHand}</span>
			},
			{ key: 'onOrder', header: t('On order', 'parts.table'), align: 'right' }
		],
		[]
	);

	/**
	 * Loads the requested page of parts.
	 * @param page - Zero-based page number.
	 * @returns Nothing.
	 */
	const handlePageChange = useCallback((page: number): void => parts.setPage(page), [parts]);

	if (parts.error) {
		return (
			<div className={styles.error} role="alert" data-testid="parts-error">
				{tt('Could not load parts: {message}', 'parts.table', { message: parts.error })}
			</div>
		);
	}

	return (
		<div className={styles.container}>
			{parts.loading && (
				<div className={styles.loading} data-testid="parts-loading">
					{t('Loading parts…', 'parts.table')}
				</div>
			)}
			{parts.isEmpty ? (
				<div className={styles.empty} data-testid="parts-empty">
					{t('No parts match your filters.', 'parts.table')}
				</div>
			) : (
				<>
					<div className={styles.summary} data-testid="parts-total">
						{tt('{count} parts', 'parts.table', { count: parts.totalElements })}
					</div>
					<Table columns={columns} rows={parts.parts} rowKey={partKey} testId="parts-table" />
				</>
			)}
			<Pagination
				page={parts.page}
				totalPages={parts.totalPages}
				disabled={parts.loading}
				onPageChange={handlePageChange}
			/>
		</div>
	);
};

PartsTable.displayName = 'PartsTable';

export default observer(PartsTable);
