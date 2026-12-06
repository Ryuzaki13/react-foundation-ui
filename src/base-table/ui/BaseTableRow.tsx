import { type KeyboardEvent, type MouseEvent } from "react";

import { pickExistingMapValues } from "@ryuzaki13/react-foundation-lib/array";
import { isTableInteractiveElement, type FoundationTableRow } from "@ryuzaki13/react-foundation-lib/table";
import { cn, handleKeyboardActivation } from "@ryuzaki13/react-foundation-lib/utils";

import { Sortable } from "../../sortable";
import { TABLE_SELECTION_MODE_NONE } from "../lib/tableSelectionConstants";
import { type BaseTableLayout } from "../model/baseTableLayoutTypes";
import { type BaseTableProps } from "../model/baseTableTypes";

import styles from "./BaseTable.module.scss";
import { BaseTableCell } from "./BaseTableCell";

type BaseTableRowProps<TData extends object> = Pick<
	BaseTableProps<TData>,
	| "selectionMode"
	| "selectionIndicatorColumnId"
	| "rowReordering"
	| "onActivateRow"
	| "isRowInteractive"
	| "interactiveElementSelector"
	| "getRowClassName"
	| "getCellClassName"
	| "getCellStyle"
	| "getCellLayout"
	| "renderCellContent"
> & {
	readonly row: FoundationTableRow<TData>;
	readonly layout: BaseTableLayout<TData>;
};

/** Активирует строку мышью и клавиатурой, не перехватывая вложенные элементы управления. */
export function BaseTableRow<TData extends object>({
	row,
	layout,
	selectionMode = TABLE_SELECTION_MODE_NONE,
	rowReordering,
	onActivateRow,
	isRowInteractive,
	interactiveElementSelector,
	getRowClassName,
	...cellProps
}: BaseTableRowProps<TData>) {
	const interactive = isRowInteractive?.(row) ?? Boolean(onActivateRow);
	const cellsByColumnId = new Map(row.getVisibleCells().map((cell) => [cell.column.id, cell]));
	const cells = pickExistingMapValues(layout.columnIds, cellsByColumnId);

	const handleClick = (event: MouseEvent<HTMLTableRowElement>) => {
		if (isTableInteractiveElement(event.target, interactiveElementSelector)) return;

		onActivateRow?.(row);
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
		if (isTableInteractiveElement(event.target, interactiveElementSelector)) return;

		handleKeyboardActivation(event, () => onActivateRow?.(row));
	};

	const rowProps = {
		className: cn(interactive && styles.bodyRowInteractive, row.getIsSelected() && styles.bodyRowSelected, getRowClassName?.(row)),
		"aria-selected": selectionMode !== TABLE_SELECTION_MODE_NONE ? row.getIsSelected() : undefined,
		tabIndex: interactive ? 0 : undefined,
		onClick: interactive && onActivateRow ? handleClick : undefined,
		onKeyDown: interactive && onActivateRow ? handleKeyDown : undefined
	};
	const content = cells.map((cell) => <BaseTableCell key={cell.id} cell={cell} layout={layout} {...cellProps} />);

	return rowReordering ? (
		<Sortable.Item as="tr" id={row.id} disabled={rowReordering.disabled} {...rowProps}>
			{content}
		</Sortable.Item>
	) : (
		<tr {...rowProps}>{content}</tr>
	);
}
