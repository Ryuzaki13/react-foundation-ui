import { type FoundationTableHeader, type TableColumnSizingUnit } from "@ryuzaki13/react-foundation-lib/table";
import { cn } from "@ryuzaki13/react-foundation-lib/utils";

import { FlexContainer } from "../../flex";
import { TableHeaderInteractionCell } from "../../table-column-interactions";
import { type BaseTableProps } from "../model/baseTableTypes";

import styles from "./BaseTable.module.scss";
import { BaseTableHeaderContent } from "./BaseTableHeaderContent";

type BaseTableHeaderCellProps<TData extends object> = {
	readonly header: FoundationTableHeader<TData>;
	readonly isPinnedStart: boolean;
	readonly insetInlineStart?: string;
	readonly isPinnedBoundary: boolean;
	readonly isDragDisabled: boolean;
	readonly enableColumnResizing: boolean;
	readonly enableColumnReordering: boolean;
	readonly columnResizeMinWidth: number | undefined;
	readonly columnSizingUnit?: TableColumnSizingUnit;
	readonly renderHeaderContextMenu?: BaseTableProps<TData>["renderHeaderContextMenu"];
	readonly onResizeColumn: (columnId: string, width: number) => void;
	readonly onResetColumnWidth: (columnId: string) => void;
};

/** Переносит колонку за содержимое заголовка, сохраняя клавиатурные действия потребителя. */
export function BaseTableHeaderCell<TData extends object>({
	header,
	isPinnedStart,
	insetInlineStart,
	isPinnedBoundary,
	isDragDisabled,
	enableColumnResizing,
	enableColumnReordering,
	columnResizeMinWidth,
	columnSizingUnit,
	renderHeaderContextMenu,
	onResizeColumn,
	onResetColumnWidth
}: BaseTableHeaderCellProps<TData>) {
	const draggable = enableColumnReordering && !isDragDisabled;
	const resizable = enableColumnResizing && !header.isPlaceholder && header.column.columns.length === 0;

	return (
		<TableHeaderInteractionCell
			columnId={header.column.id}
			data-column-id={header.column.id}
			colSpan={header.colSpan}
			dragDisabled={!draggable}
			draggingClassName={styles.headerCellDragging}
			className={cn(styles.headerCell, isPinnedStart && styles.headerCellPinnedStart, isPinnedBoundary && styles.pinnedStartBoundary)}
			style={isPinnedStart ? { insetInlineStart } : undefined}
			resizeHandle={
				resizable
					? {
							columnId: header.column.id,
							minWidth: columnResizeMinWidth,
							unit: columnSizingUnit,
							onResize: onResizeColumn,
							onReset: onResetColumnWidth
						}
					: undefined
			}>
			{({ listeners, setActivatorElement }) => (
				<FlexContainer
					ref={draggable ? setActivatorElement : undefined}
					align="center"
					className={cn(styles.headerCellContent, draggable && styles.headerCellDraggable)}
					onPointerDown={draggable ? (event) => listeners?.onPointerDown?.(event) : undefined}>
					<BaseTableHeaderContent header={header} renderHeaderContextMenu={renderHeaderContextMenu} />
				</FlexContainer>
			)}
		</TableHeaderInteractionCell>
	);
}
