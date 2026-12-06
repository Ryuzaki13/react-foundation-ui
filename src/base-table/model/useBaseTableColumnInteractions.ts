import { useCallback } from "react";

import { type DragEndEvent } from "@dnd-kit/core";
import { useDndSortableSensors } from "@ryuzaki13/react-foundation-lib/hooks";
import {
	patchTableColumnWidth,
	removeTableColumnWidth,
	resolveReorderedTableHeaderColumns,
	resolveTableColumnOrder
} from "@ryuzaki13/react-foundation-lib/table";

import { getSortableReorderResult } from "../../sortable";

import { type BaseTableProps } from "./baseTableTypes";

const COLUMN_DRAG_ACTIVATION_DISTANCE = 8;

type UseBaseTableColumnInteractionsOptions<TData extends object> = Pick<
	BaseTableProps<TData>,
	"table" | "columnState" | "columnResizeMinWidth" | "columnSizingUnit"
> & {
	readonly visibleColumnIds: readonly string[];
};

type BaseTableColumnInteractions = {
	readonly sensors: ReturnType<typeof useDndSortableSensors>;
	readonly handleResizeColumn: (columnId: string, width: number) => void;
	readonly handleResetColumnWidth: (columnId: string) => void;
	readonly handleHeaderColumnDragEnd: (event: DragEndEvent) => void;
};

/** Меняет состояние колонок; скрытые и закреплённые колонки сохраняет общий runtime Foundation. */
export function useBaseTableColumnInteractions<TData extends object>({
	table,
	columnState,
	columnResizeMinWidth,
	columnSizingUnit,
	visibleColumnIds
}: UseBaseTableColumnInteractionsOptions<TData>): BaseTableColumnInteractions {
	const sensors = useDndSortableSensors({ activationDistance: COLUMN_DRAG_ACTIVATION_DISTANCE });

	const handleResizeColumn = useCallback(
		(columnId: string, width: number) => {
			table.setColumnSizing((current) => patchTableColumnWidth(current, columnId, width, columnResizeMinWidth, columnSizingUnit));
		},
		[columnResizeMinWidth, columnSizingUnit, table]
	);

	const handleResetColumnWidth = useCallback(
		(columnId: string) => {
			table.setColumnSizing((current) => removeTableColumnWidth(current, columnId));
		},
		[table]
	);

	const handleHeaderColumnDragEnd = useCallback(
		(event: DragEndEvent) => {
			const reorder = getSortableReorderResult({ event, items: visibleColumnIds });

			if (!reorder) return;

			const currentOrder = resolveTableColumnOrder({
				ids: table.getAllLeafColumns().map((column) => column.id),
				order: columnState.columnOrder
			});
			const nextOrder = resolveReorderedTableHeaderColumns({
				order: currentOrder,
				headerIds: visibleColumnIds,
				pinnedIds: columnState.columnPinning.start ?? [],
				activeId: String(reorder.activeId),
				overId: String(reorder.overId)
			});

			if (!nextOrder) return;

			table.setColumnOrder(nextOrder);
		},
		[columnState, table, visibleColumnIds]
	);

	return { sensors, handleResizeColumn, handleResetColumnWidth, handleHeaderColumnDragEnd };
}
