import { useRef } from "react";

import { BaseTable, BaseTableReachEnd } from "../base-table";
import { TABLE_SELECTION_MODE_NONE } from "../base-table/lib/tableSelectionConstants";

import { type TreeTableProps } from "./model/treeTableTypes";
import { useTreeTableRuntime } from "./model/useTreeTableRuntime";
import { TreeTableCellContent } from "./ui/TreeTableCellContent";

/** Собирает древовидную таблицу: runtime владеет состоянием, ячейка дерева — expander и отступами. */
export function TreeTable<TData extends object>(props: TreeTableProps<TData>) {
	const runtime = useTreeTableRuntime(props);
	const scrollableRef = useRef<HTMLDivElement | null>(null);

	return (
		<BaseTable
			id={props.id}
			table={runtime.table}
			columnState={runtime.columnState}
			title={props.title}
			isLoading={props.isLoading}
			isFetching={props.isFetching}
			className={props.className}
			tableClassName={props.tableClassName}
			selectionMode={runtime.selectionMode}
			selectionIndicatorColumnId={runtime.treeColumnId}
			scrollableRef={scrollableRef}
			interactiveElementSelector='[data-tree-table-interactive="true"]'
			onActivateRow={runtime.selectionMode !== TABLE_SELECTION_MODE_NONE || props.onRowClick ? runtime.activateRow : undefined}
			isRowInteractive={runtime.isRowInteractive}
			getRowClassName={runtime.getRowClassName}
			getCellLayout={({ cell }) => runtime.mergedCellLayout.get(cell.id)}
			renderHeaderContextMenu={props.renderHeaderContextMenu}
			enableColumnResizing={props.enableColumnResizing}
			enableColumnReordering={props.enableColumnReordering}
			columnResizeMinWidth={props.columnResizeMinWidth}
			columnSizingUnit={props.columnSizingUnit}
			tableWidth={props.tableWidth}
			renderCellContent={(args) => (
				<TreeTableCellContent
					args={args}
					formatting={runtime.formatting}
					originalRow={runtime.resolveOriginalRow(args.row)}
					treeColumnId={runtime.treeColumnId}
					indentSize={props.indentSize ?? 1}
					renderCellContent={props.renderCellContent}
				/>
			)}
			afterTableContent={
				<BaseTableReachEnd
					scrollableRef={scrollableRef}
					rowIds={runtime.rowIds}
					isLoading={props.isLoading}
					isFetching={props.isFetching}
					onReachEnd={props.onReachEnd}
				/>
			}
		/>
	);
}
