import { type FoundationTableHeader, type TableColumnSizingUnit } from "@ryuzaki13/react-foundation-lib/table";
import { cn } from "@ryuzaki13/react-foundation-lib/utils";
import { GripVerticalIcon } from "lucide-react";

import { Button } from "../../button";
import { FlexContainer } from "../../flex";
import { TableHeaderInteractionCell } from "../../table-column-interactions";
import { UI_APPEARANCE_GHOST } from "../../uiSchemeConstants";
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
			{({ attributes, listeners, setActivatorElement }) => (
				<FlexContainer
					align="center"
					gap="xs"
					className={cn(styles.headerCellContent, draggable && styles.headerCellDraggable)}
					onPointerDown={draggable ? (event) => listeners?.onPointerDown?.(event) : undefined}>
					<BaseTableHeaderContent header={header} renderHeaderContextMenu={renderHeaderContextMenu} />

					{draggable && (
						<Button
							{...attributes}
							ref={setActivatorElement}
							appearance={UI_APPEARANCE_GHOST}
							icon={<GripVerticalIcon />}
							aria-label="Изменить порядок колонки"
							data-action="reorder-table-column"
							data-column-id={header.column.id}
							onKeyDown={(event) => listeners?.onKeyDown?.(event)}
							className={styles.headerDragHandle}
						/>
					)}
				</FlexContainer>
			)}
		</TableHeaderInteractionCell>
	);
}
