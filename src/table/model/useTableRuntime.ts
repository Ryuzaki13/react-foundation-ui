import { useMemo, useRef, type RefObject } from "react";

import { type DragEndEvent } from "@dnd-kit/core";
import { moveArrayItem } from "@ryuzaki13/react-foundation-lib/array";
import {
	foundationTableFeatures,
	useTableRowSelection,
	type FoundationTableInstance,
	type FoundationTableRow
} from "@ryuzaki13/react-foundation-lib/table";
import { useTable } from "@tanstack/react-table";

import {
	buildBaseTableMergedCellsLayout,
	buildTableFormattingSnapshot,
	getOrderedVisibleLeafColumns,
	useTableColumnState,
	type BaseTableColumnState,
	type BaseTableProps,
	type BaseTableRowReordering,
	type TableFormattingSnapshot
} from "../../base-table";
import { TABLE_SELECTION_MODE_MULTI, TABLE_SELECTION_MODE_NONE } from "../../base-table/lib/tableSelectionConstants";
import { getSortableReorderResult } from "../../sortable";
import { defaultGetRowId } from "../lib/defaultGetRowId";

import { type TableProps } from "./tableTypes";

type UseTableRuntimeOptions<TData extends object> = Pick<
	TableProps<TData>,
	| "data"
	| "columns"
	| "getRowId"
	| "selectionMode"
	| "selectedRowIds"
	| "rowReordering"
	| "getRowCanSelect"
	| "onRowClick"
	| "onRowSelectionChange"
	| "columnVisibility"
	| "defaultColumnVisibility"
	| "onColumnVisibilityChange"
	| "columnOrder"
	| "defaultColumnOrder"
	| "onColumnOrderChange"
	| "columnSizing"
	| "defaultColumnSizing"
	| "columnSizingUnit"
	| "columnResizeMinWidth"
	| "onColumnSizingChange"
	| "columnPinning"
	| "defaultColumnPinning"
	| "onColumnPinningChange"
>;

type TableRuntime<TData extends object> = {
	readonly table: FoundationTableInstance<TData>;
	readonly columnState: BaseTableColumnState;
	readonly formatting: TableFormattingSnapshot;
	readonly scrollableRef: RefObject<HTMLDivElement | null>;
	readonly rowIds: readonly string[];
	readonly reachEndSourceRows: readonly TData[] | undefined;
	readonly selectionIndicatorColumnId: string | undefined;
	readonly onActivateRow: BaseTableProps<TData>["onActivateRow"];
	readonly isRowInteractive: NonNullable<BaseTableProps<TData>["isRowInteractive"]>;
	readonly getCellLayout: NonNullable<BaseTableProps<TData>["getCellLayout"]>;
	readonly rowReordering: BaseTableRowReordering | undefined;
};

/** Собирает плоскую модель таблицы и переводит пользовательские действия в selection и порядок исходных строк. */
export function useTableRuntime<TData extends object>(options: UseTableRuntimeOptions<TData>): TableRuntime<TData> {
	const {
		data,
		columns,
		getRowId,
		selectionMode = TABLE_SELECTION_MODE_NONE,
		selectedRowIds,
		rowReordering,
		getRowCanSelect,
		onRowClick,
		onRowSelectionChange
	} = options;

	// TanStack принимает изменяемые массивы; собственные снимки сохраняют readonly-контракт без приведений типов и мутаций.
	const tableData = useMemo(() => Array.from(data ?? []), [data]);
	const tableColumns = useMemo(() => Array.from(columns), [columns]);
	const formatting = useMemo(() => buildTableFormattingSnapshot(columns), [columns]);
	const resolveRowId = getRowId ?? defaultGetRowId<TData>;
	const rowById = useMemo(() => new Map(tableData.map((row, index) => [resolveRowId(row, index), row])), [resolveRowId, tableData]);
	const availableRowIds = useMemo(() => Array.from(rowById.keys()), [rowById]);
	const scrollableRef = useRef<HTMLDivElement | null>(null);

	const { rowSelection, activateRowSelection } = useTableRowSelection({
		availableRowIds,
		rowById,
		selectionMode,
		selectedRowIds,
		onRowSelectionChange
	});

	const { columnState, ...columnHandlers } = useTableColumnState(options);
	const table = useTable({
		features: foundationTableFeatures,
		data: tableData,
		columns: tableColumns,
		state: { ...columnState, rowSelection },
		...columnHandlers,
		getRowId: (row, index) => resolveRowId(row, index),
		enableMultiRowSelection: selectionMode === TABLE_SELECTION_MODE_MULTI,
		enableRowSelection: (row) => selectionMode !== TABLE_SELECTION_MODE_NONE && (getRowCanSelect?.(row.original) ?? true)
	});

	const visibleColumns = useMemo(
		() => (tableColumns.length > 0 ? getOrderedVisibleLeafColumns(table, columnState) : []),
		[table, columnState, tableColumns]
	);
	const rows = table.getRowModel().rows;
	const rowIds = useMemo(() => rows.map((row) => row.id), [rows]);
	const mergedCellLayout = useMemo(() => buildBaseTableMergedCellsLayout({ rows, columns: visibleColumns }), [rows, visibleColumns]);

	const handleRowDragEnd = (event: DragEndEvent) => {
		if (!rowReordering || rowReordering.disabled) return;

		const reorder = getSortableReorderResult({ event, items: rowIds });

		if (!reorder) return;

		rowReordering.onReorder(
			moveArrayItem(
				rows.map((row) => row.original),
				reorder.fromIndex,
				reorder.toIndex
			)
		);
	};

	const activateRow = (row: FoundationTableRow<TData>) => {
		activateRowSelection(row.id, row.getCanSelect());
		onRowClick?.(row.original);
	};

	return {
		table,
		columnState,
		formatting,
		scrollableRef,
		rowIds: availableRowIds,
		reachEndSourceRows: getRowId ? undefined : tableData,
		selectionIndicatorColumnId: visibleColumns[0]?.id,
		onActivateRow: selectionMode !== TABLE_SELECTION_MODE_NONE || onRowClick ? activateRow : undefined,
		isRowInteractive: (row) => Boolean(onRowClick || (selectionMode !== TABLE_SELECTION_MODE_NONE && row.getCanSelect())),
		getCellLayout: ({ cell }) => mergedCellLayout.get(cell.id),
		rowReordering: rowReordering ? { disabled: rowReordering.disabled, onDragEnd: handleRowDragEnd } : undefined
	};
}
