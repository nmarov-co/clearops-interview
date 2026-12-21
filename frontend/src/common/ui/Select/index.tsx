/**
 * Labeled native select with a list of value and label options.
 */
import React, { ChangeEvent, memo, useCallback, useId } from 'react';

import importedStyles from './Select.module.less';

const styles: Styles = importedStyles;

/** One selectable option. */
export interface SelectOption {
	/** Value reported on change. */
	value: string;
	/** Visible text, already translated. */
	label: string;
}

/** Props of the Select component. */
export interface SelectProps {
	/** Visible label, already translated. */
	label: string;
	/** Currently selected value. */
	value: string;
	/** Options in display order. */
	options: SelectOption[];
	/** data-testid of the select element. */
	testId: string;
	/** Called with the newly selected value. */
	onChange: (value: string) => void;
}

const Select: React.FC<SelectProps> = ({ label, value, options, testId, onChange }) => {
	const id = useId();

	/**
	 * Forwards the newly selected value.
	 * @param event - Change event of the select.
	 * @returns Nothing.
	 */
	const handleChange = useCallback(
		(event: ChangeEvent<HTMLSelectElement>): void => onChange(event.target.value),
		[onChange]
	);

	return (
		<div className={styles.field}>
			<label htmlFor={id} className={styles.label}>
				{label}
			</label>
			<select id={id} className={styles.select} value={value} onChange={handleChange} data-testid={testId}>
				{options.map((option) => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</select>
		</div>
	);
};

Select.displayName = 'Select';

export default memo(Select);
