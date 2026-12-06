import { useMemo } from "react";

import {
	foundationTableFeatures,
	useTableRowSelection,
	type FoundationTableInstance,
	type FoundationTableRow,
	type TableSelectionMode
} from "@ryuzaki13/react-foundation-lib/table";
import { buildTreeTableRows, type TreeTableRowNode } from "@ryuzaki13/react-foundation-lib/tree-table";
import { useTable } from "@tanstack/react-table";

import {
	buildBaseTableMergedCellsLayout,
	buildTableFormattingSnapshot,
	getOrderedVisibleLeafColumns,
	useTableColumnState,
	type BaseTableCellLayoutById,
	type BaseTableColumnState,
	type TableFormattingSnapshot,
	type UseTableColumnStateOptions
} from "../../base-table";
import { TABLE_SELECTION_MODE_NONE, TABLE_SELECTION_MODE_MULTI } from "../../base-table/lib/tableSelectionConstants";
import { resolveOriginalTreeTableRow } from "../lib/resolveOriginalTreeTableRow";

import { type TreeTableProps } from "./treeTableTypes";
import { useTreeTableExpansion } from "./useTreeTableExpansion";

type UseTreeTableRuntimeOptions<TData extends object> = Readonly<UseTableColumnStateOptions> &
	Readonly<
		Pick<
			TreeTableProps<TData>,
			| "data"
			| "columns"
			| "hierarchy"
			| "expandFirstLevel"
			| "defaultExpandedRowIds"
			| "treeColumnId"
			| "selectionMode"
			| "onRowSelectionChange"
			| "onExpandedRowIdsChange"
			| "onRowClick"
			| "getRowCanSelect"
			| "getRowClassName"
		>
	>;

type TreeTableRuntime<TData extends object> = {
	readonly table: FoundationTableInstance<TreeTableRowNode<TData>>;
	readonly columnState: BaseTableColumnState;
	readonly formatting: TableFormattingSnapshot;
	readonly mergedCellLayout: BaseTableCellLayoutById;
	readonly treeColumnId: string | undefined;
	readonly rowIds: readonly string[];
	readonly selectionMode: TableSelectionMode;
	readonly activateRow: (row: FoundationTableRow<TreeTableRowNode<TData>>) => void;
	readonly resolveOriginalRow: (row: FoundationTableRow<TreeTableRowNode<TData>>) => TData;
	readonly isRowInteractive: (row: FoundationTableRow<TreeTableRowNode<TData>>) => boolean;
	readonly getRowClassName: (row: FoundationTableRow<TreeTableRowNode<TData>>) => string | undefined;
};

/** Владеет иерархией, состоянием TanStack и адаптацией исходных строк; UI собирает готовый runtime. */
export function useTreeTableRuntime<TData extends object>(options: UseTreeTableRuntimeOptions<TData>): TreeTableRuntime<TData> {
	const {
		data,
		columns,
		hierarchy,
		expandFirstLevel = false,
		defaultExpandedRowIds,
		treeColumnId,
		selectionMode = TABLE_SELECTION_MODE_NONE,
		onRowSelectionChange,
		onExpandedRowIdsChange,
		onRowClick,
		getRowCanSelect,
		getRowClassName
	} = options;
	const treeData = useMemo(() => buildTreeTableRows(data ?? [], hierarchy), [data, hierarchy]);
	const runtimeColumns = useMemo(() => [...columns], [columns]);
	const formatting = useMemo(() => buildTableFormattingSnapshot(columns), [columns]);
	const initialExpandedRowIds = useMemo(
		() => [...new Set([...(defaultExpandedRowIds ?? []), ...(expandFirstLevel ? treeData.rootRowIds : [])])],
		[defaultExpandedRowIds, expandFirstLevel, treeData.rootRowIds]
	);
	const { expanded, onExpandedChange } = useTreeTableExpansion({
		availableRowIds: treeData.allRowIds,
		initialExpandedRowIds,
		onExpandedRowIdsChange
	});

	const { rowSelection, activateRowSelection } = useTableRowSelection({
		availableRowIds: treeData.allRowIds,
		rowById: treeData.rowById,
		selectionMode,
		onRowSelectionChange
	});

	const { columnState, onColumnOrderChange, onColumnPinningChange, onColumnSizingChange, onColumnVisibilityChange } =
		useTableColumnState(options);
	const resolveOriginalRow = (row: FoundationTableRow<TreeTableRowNode<TData>>) => resolveOriginalTreeTableRow(row, treeData.rowById);

	const table = useTable<typeof foundationTableFeatures, TreeTableRowNode<TData>>({
		features: foundationTableFeatures,
		data: treeData.rows,
		columns: runtimeColumns,
		// Раскрытие принадлежит нашей модели по стабильным ID; смена identity данных не должна его сбрасывать.
		autoResetExpanded: false,
		state: { ...columnState, expanded, rowSelection },
		getRowId: (row) => hierarchy.getRowId(row),
		getSubRows: (row) => row.children,
		onColumnOrderChange,
		onColumnPinningChange,
		onColumnSizingChange,
		onColumnVisibilityChange,
		onExpandedChange,
		enableMultiRowSelection: selectionMode === TABLE_SELECTION_MODE_MULTI,
		enableRowSelection: (row) =>
			selectionMode !== TABLE_SELECTION_MODE_NONE && (getRowCanSelect ? getRowCanSelect(resolveOriginalRow(row)) : true)
	});

	const leafColumns = table.getAllLeafColumns();
	const visibleColumns = useMemo(
		() => (leafColumns.length > 0 ? getOrderedVisibleLeafColumns(table, columnState) : []),
		[table, columnState, leafColumns]
	);
	const resolvedTreeColumnId = treeColumnId ?? visibleColumns[0]?.id;
	const rows = table.getRowModel().rows;
	const mergedCellLayout = useMemo(
		() =>
			buildBaseTableMergedCellsLayout({
				rows,
				columns: visibleColumns,
				resolveRowBoundaryKey: (row) => row.depth,
				excludeColumnIds: resolvedTreeColumnId ? new Set([resolvedTreeColumnId]) : undefined
			}),
		[rows, visibleColumns, resolvedTreeColumnId]
	);

	const activateRow = (row: FoundationTableRow<TreeTableRowNode<TData>>) => {
		activateRowSelection(row.id, row.getCanSelect());

		onRowClick?.(resolveOriginalRow(row));
	};

	return {
		table,
		columnState,
		formatting,
		mergedCellLayout,
		treeColumnId: resolvedTreeColumnId,
		rowIds: treeData.allRowIds,
		selectionMode,
		activateRow,
		resolveOriginalRow,
		isRowInteractive: (row) => Boolean(onRowClick || (selectionMode !== TABLE_SELECTION_MODE_NONE && row.getCanSelect())),
		getRowClassName: (row) => getRowClassName?.(resolveOriginalRow(row))
	};
}
