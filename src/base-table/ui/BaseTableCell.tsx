import { type CSSProperties } from "react";

import { getTableColumnMeta, type FoundationTableCell } from "@ryuzaki13/react-foundation-lib/table";
import { cn } from "@ryuzaki13/react-foundation-lib/utils";
import { flexRender } from "@tanstack/react-table";

import { type BaseTableLayout } from "../model/baseTableLayoutTypes";
import { type BaseTableCellRenderArgs, type BaseTableProps } from "../model/baseTableTypes";

import styles from "./BaseTable.module.scss";

type BaseTableCellProps<TData extends object> = Pick<
	BaseTableProps<TData>,
	"getCellClassName" | "getCellStyle" | "getCellLayout" | "renderCellContent" | "selectionIndicatorColumnId"
> & {
	readonly cell: FoundationTableCell<TData>;
	readonly layout: Pick<BaseTableLayout<TData>, "startPinnedOffsets" | "lastPinnedColumnId">;
};

/** Применяет общий layout ячейки, оставляя форматирование и пользовательское содержимое адаптеру. */
export function BaseTableCell<TData extends object>({
	cell,
	layout,
	getCellClassName,
	getCellStyle,
	getCellLayout,
	renderCellContent,
	selectionIndicatorColumnId
}: BaseTableCellProps<TData>) {
	const columnMeta = getTableColumnMeta(cell.column.columnDef);
	const defaultContent = flexRender(cell.column.columnDef.cell, cell.getContext());
	const renderArgs: BaseTableCellRenderArgs<TData> = { row: cell.row, cell, defaultContent, columnMeta };

	const cellLayout = getCellLayout?.(renderArgs);
	const isPinnedStart = cell.column.getIsPinned() === "start";
	const isPinnedBoundary = cell.column.id === layout.lastPinnedColumnId;
	const style: CSSProperties = {
		...(columnMeta?.align ? { textAlign: columnMeta.align } : {}),
		...(isPinnedStart ? { insetInlineStart: layout.startPinnedOffsets[cell.column.id] ?? "0px" } : {}),
		...getCellStyle?.(renderArgs)
	};

	return (
		<td
			className={cn(
				styles.bodyCell,
				isPinnedStart && styles.bodyCellPinnedStart,
				isPinnedBoundary && styles.pinnedStartBoundary,
				cell.column.id === selectionIndicatorColumnId && cell.row.getIsSelected() && styles.selectedIndicatorCell,
				cellLayout?.mergeWithNext && styles.bodyCellMergedWithNext,
				getCellClassName?.(renderArgs)
			)}
			style={style}>
			{cellLayout?.hideContent ? null : renderCellContent ? renderCellContent(renderArgs) : defaultContent}
		</td>
	);
}
