/**
 * Previous and next page controls with a "Page x of y" label. Pages are zero-based internally.
 */
import React, { memo, useCallback } from 'react';

import { t, tt } from '../../../config/base';

import importedStyles from './Pagination.module.less';

const styles: Styles = importedStyles;

/** Props of the Pagination component. */
export interface PaginationProps {
	/** Current zero-based page. */
	page: number;
	/** Total number of pages. */
	totalPages: number;
	/** Disables both buttons, for example while loading. */
	disabled?: boolean;
	/** Called with the requested zero-based page. */
	onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ page, totalPages, disabled, onPageChange }) => {
	/**
	 * Requests the previous page.
	 * @returns Nothing.
	 */
	const handlePrevious = useCallback((): void => onPageChange(page - 1), [onPageChange, page]);

	/**
	 * Requests the next page.
	 * @returns Nothing.
	 */
	const handleNext = useCallback((): void => onPageChange(page + 1), [onPageChange, page]);

	if (totalPages <= 1) {
		return null;
	}

	return (
		<div className={styles.pagination}>
			<button
				type="button"
				className={styles.button}
				onClick={handlePrevious}
				disabled={disabled || page <= 0}
				data-testid="pagination-prev"
			>
				{t('Previous', 'pagination')}
			</button>
			<span className={styles.info} data-testid="pagination-info">
				{tt('Page {page} of {total}', 'pagination', { page: page + 1, total: totalPages })}
			</span>
			<button
				type="button"
				className={styles.button}
				onClick={handleNext}
				disabled={disabled || page >= totalPages - 1}
				data-testid="pagination-next"
			>
				{t('Next', 'pagination')}
			</button>
		</div>
	);
};

Pagination.displayName = 'Pagination';

export default memo(Pagination);
