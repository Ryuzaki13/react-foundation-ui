import { cn } from "@ryuzaki13/react-foundation-lib/utils";

import { Scrollable } from "../../misc";
import { TABLE_WIDTH_MODE_AUTO } from "../lib/tableWidthModeConstants";
import { type BaseTableProps } from "../model/baseTableTypes";
import { useBaseTableColumnInteractions } from "../model/useBaseTableColumnInteractions";
import { useBaseTableLayout } from "../model/useBaseTableLayout";

import styles from "./BaseTable.module.scss";
import { BaseTableBody } from "./BaseTableBody";
import { BaseTableHead } from "./BaseTableHead";

/** Собирает каркас Table и TreeTable; раскладка колонок, шапка и строки имеют отдельных владельцев. */
export function BaseTable<TData extends object>({
	id,
	table,
	columnState,
	title,
	isLoading,
	isFetching,
	className,
	minHeight,
	tableClassName,
	selectionIndicatorColumnId,
	tableWidth = TABLE_WIDTH_MODE_AUTO,
	columnSizingUnit = "px",
	selectionMode,
	scrollableRef,
	interactiveElementSelector,
	onActivateRow,
	isRowInteractive,
	getRowClassName,
	getCellClassName,
	getCellStyle,
	getCellLayout,
	renderCellContent,
	renderHeaderContextMenu,
	enableColumnResizing,
	enableColumnReordering,
	rowReordering,
	columnResizeMinWidth,
	afterTableContent
}: BaseTableProps<TData>) {
	const layout = useBaseTableLayout({ table, columnState, columnSizingUnit, tableWidth });
	const { sensors, handleResizeColumn, handleResetColumnWidth, handleHeaderColumnDragEnd } = useBaseTableColumnInteractions({
		table,
		columnState,
		columnSizingUnit,
		columnResizeMinWidth,
		visibleColumnIds: layout.columnIds
	});

	return (
		<div className={cn(styles.root, className)} style={{ minHeight }}>
			<Scrollable ref={scrollableRef} className={styles.scrollable}>
				<table id={id} className={tableClassName} style={layout.width ? { width: layout.width, tableLayout: "fixed" } : undefined}>
					{title && <caption>{title}</caption>}

					<colgroup>
						{layout.columns.map((column) => (
							<col key={column.id} style={{ width: column.width }} />
						))}
					</colgroup>

					<BaseTableHead
						table={table}
						columnState={columnState}
						layout={layout}
						sensors={sensors}
						enableColumnResizing={enableColumnResizing}
						enableColumnReordering={enableColumnReordering}
						columnResizeMinWidth={columnResizeMinWidth}
						columnSizingUnit={columnSizingUnit}
						renderHeaderContextMenu={renderHeaderContextMenu}
						onResizeColumn={handleResizeColumn}
						onResetColumnWidth={handleResetColumnWidth}
						onDragEnd={handleHeaderColumnDragEnd}
					/>
					<BaseTableBody
						table={table}
						layout={layout}
						sensors={sensors}
						isLoading={isLoading}
						isFetching={isFetching}
						selectionMode={selectionMode}
						selectionIndicatorColumnId={selectionIndicatorColumnId}
						rowReordering={rowReordering}
						onActivateRow={onActivateRow}
						isRowInteractive={isRowInteractive}
						interactiveElementSelector={interactiveElementSelector}
						getRowClassName={getRowClassName}
						getCellClassName={getCellClassName}
						getCellStyle={getCellStyle}
						getCellLayout={getCellLayout}
						renderCellContent={renderCellContent}
					/>
				</table>

				{afterTableContent}
			</Scrollable>
		</div>
	);
}
