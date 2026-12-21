/**
 * Labeled single-line text input that reports the new value on every change.
 */
import React, { ChangeEvent, memo, useCallback, useId } from 'react';

import importedStyles from './TextInput.module.less';

const styles: Styles = importedStyles;

/** Props of the TextInput component. */
export interface TextInputProps {
	/** Visible label, already translated. */
	label: string;
	/** Current value. */
	value: string;
	/** Placeholder, already translated. */
	placeholder?: string;
	/** data-testid of the input element. */
	testId: string;
	/** Called with the new value on every change. */
	onChange: (value: string) => void;
}

const TextInput: React.FC<TextInputProps> = ({ label, value, placeholder, testId, onChange }) => {
	const id = useId();

	/**
	 * Forwards the input's new value.
	 * @param event - Change event of the input.
	 * @returns Nothing.
	 */
	const handleChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>): void => onChange(event.target.value),
		[onChange]
	);

	return (
		<div className={styles.field}>
			<label htmlFor={id} className={styles.label}>
				{label}
			</label>
			<input
				id={id}
				type="search"
				className={styles.input}
				value={value}
				placeholder={placeholder}
				onChange={handleChange}
				data-testid={testId}
			/>
		</div>
	);
};

TextInput.displayName = 'TextInput';

export default memo(TextInput);
