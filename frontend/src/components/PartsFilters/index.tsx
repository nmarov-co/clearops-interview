/**
 * Search box and category filter of the parts list.
 */
import { observer } from 'mobx-react';
import React, { useCallback, useMemo } from 'react';

import Select, { SelectOption } from '../../common/ui/Select';
import TextInput from '../../common/ui/TextInput';
import { t } from '../../config/base';
import { useStores } from '../../hooks/useStores';

import importedStyles from './PartsFilters.module.less';

const styles: Styles = importedStyles;

const PartsFilters: React.FC = () => {
	const { parts } = useStores();

	const categoryOptions = useMemo<SelectOption[]>(
		() => [
			{ value: '', label: t('All categories', 'parts.filters') },
			...parts.categories.map((category) => ({ value: category, label: t(category, 'parts.category') }))
		],
		[parts.categories]
	);

	/**
	 * Applies a new search term to the parts list.
	 * @param value - The search term as typed.
	 * @returns Nothing.
	 */
	const handleSearchChange = useCallback((value: string): void => parts.setSearch(value), [parts]);

	/**
	 * Applies a new category filter to the parts list.
	 * @param value - The selected category, or an empty string for all categories.
	 * @returns Nothing.
	 */
	const handleCategoryChange = useCallback((value: string): void => parts.setCategory(value), [parts]);

	return (
		<div className={styles.filters}>
			<TextInput
				label={t('Search', 'parts.filters')}
				placeholder={t('SKU or name', 'parts.filters')}
				value={parts.search}
				onChange={handleSearchChange}
				testId="parts-search-input"
			/>
			<Select
				label={t('Category', 'parts.filters')}
				value={parts.category}
				options={categoryOptions}
				onChange={handleCategoryChange}
				testId="parts-category-select"
			/>
		</div>
	);
};

PartsFilters.displayName = 'PartsFilters';

export default observer(PartsFilters);
