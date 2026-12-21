/**
 * Minimal data table: renders columns and rows, with an optional custom cell renderer per column.
 */
import React, { memo, ReactNode } from 'react';

import importedStyles from './Table.module.less';

const styles: Styles = importedStyles;

/** Definition of one table column. */
export interface TableColumn<T> {
	/** Unique key of the column; also used as the default property to display. */
	key: keyof T & string;
	/** Header text, already translated. */
	header: string;
	/** Horizontal alignment of header and cells. */
	align?: 'left' | 'right';
	/** Custom cell renderer; defaults to the value of `key`. */
	render?: (row: T) => ReactNode;
}

/** Props of the Table component. */
export interface TableProps<T> {
	/** Column definitions in display order. */
	columns: TableColumn<T>[];
	/** Rows to display. */
	rows: T[];
	/** Returns a stable unique key for a row. */
	rowKey: (row: T) => string | number;
	/** data-testid of the table element; rows get `<testId>-row`. */
	testId: string;
}

const Table = <T,>({ columns, rows, rowKey, testId }: TableProps<T>): React.ReactElement => (
	<table className={styles.table} data-testid={testId}>
		<thead>
			<tr>
				{columns.map((column) => (
					<th key={column.key} className={column.align === 'right' ? styles.right : undefined}>
						{column.header}
					</th>
				))}
			</tr>
		</thead>
		<tbody>
			{rows.map((row) => (
				<tr key={rowKey(row)} data-testid={`${testId}-row`}>
					{columns.map((column) => (
						<td key={column.key} className={column.align === 'right' ? styles.right : undefined}>
							{column.render ? column.render(row) : String(row[column.key] ?? '')}
						</td>
					))}
				</tr>
			))}
		</tbody>
	</table>
);

Table.displayName = 'Table';

export default memo(Table) as typeof Table;
