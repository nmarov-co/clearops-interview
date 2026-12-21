/**
 * Parts route: lets the planner search, filter and page through all parts with their stock.
 */
import { observer } from 'mobx-react';
import React, { useEffect } from 'react';

import PartsFilters from '../../components/PartsFilters';
import PartsTable from '../../components/PartsTable';
import { t } from '../../config/base';
import { useStores } from '../../hooks/useStores';

import importedStyles from './Parts.module.less';

const styles: Styles = importedStyles;

const Parts: React.FC = () => {
	const { parts } = useStores();

	useEffect(() => {
		parts.loadCategories();
		parts.loadParts();
	}, [parts]);

	return (
		<section className={styles.parts} data-testid="parts-page">
			<h2 className={styles.heading}>{t('Parts', 'parts.page')}</h2>
			<p className={styles.hint} data-testid="parts-hint">
				{t(
					'On hand: units in the warehouse now. A negative number is a backorder: more units are promised than held. ' +
						'On order: units ordered from the supplier that have not arrived yet.',
					'parts.page'
				)}
			</p>
			<PartsFilters />
			<PartsTable />
		</section>
	);
};

Parts.displayName = 'Parts';

export default observer(Parts);
