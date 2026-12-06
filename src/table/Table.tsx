import { BaseTable, BaseTableFormattedCellContent, BaseTableReachEnd } from "../base-table";

import { type TableProps } from "./model/tableTypes";
import { useTableRuntime } from "./model/useTableRuntime";

/** Собирает плоскую модель и общий табличный каркас, сохраняя оформление ячеек и browser lifecycle у их владельцев. */
export function Table<TData extends object>(props: TableProps<TData>) {
	const runtime = useTableRuntime(props);

	return (
		<BaseTable
			id={props.id}
			table={runtime.table}
			columnState={runtime.columnState}
			title={props.title}
			isLoading={props.isLoading}
			isFetching={props.isFetching}
			className={props.className}
			minHeight={props.minHeight}
			tableClassName={props.tableClassName}
			selectionMode={props.selectionMode}
			selectionIndicatorColumnId={runtime.selectionIndicatorColumnId}
			scrollableRef={runtime.scrollableRef}
			onActivateRow={runtime.onActivateRow}
			isRowInteractive={runtime.isRowInteractive}
			getRowClassName={(row) => props.getRowClassName?.(row.original)}
			getCellLayout={runtime.getCellLayout}
			renderHeaderContextMenu={props.renderHeaderContextMenu}
			enableColumnResizing={props.enableColumnResizing}
			enableColumnReordering={props.enableColumnReordering}
			rowReordering={runtime.rowReordering}
			columnResizeMinWidth={props.columnResizeMinWidth}
			columnSizingUnit={props.columnSizingUnit}
			tableWidth={props.tableWidth}
			renderCellContent={(args) => (
				<BaseTableFormattedCellContent
					args={args}
					formatting={runtime.formatting}
					rowData={args.row.original}
					rowKind="plain"
					renderCellContent={props.renderCellContent}
				/>
			)}
			afterTableContent={
				<BaseTableReachEnd
					scrollableRef={runtime.scrollableRef}
					rowIds={runtime.rowIds}
					sourceRows={runtime.reachEndSourceRows}
					isLoading={props.isLoading}
					isFetching={props.isFetching}
					onReachEnd={props.onReachEnd}
				/>
			}
		/>
	);
}
