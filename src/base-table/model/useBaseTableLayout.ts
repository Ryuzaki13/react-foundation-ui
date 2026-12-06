import { useMemo } from "react";

import { resolveTableColumnsWidth } from "@ryuzaki13/react-foundation-lib/table";

import { buildBaseTableColumnLayout, getStartPinnedColumnOffsets } from "../lib/columnPinning";
import { TABLE_WIDTH_MODE_COLUMNS, TABLE_WIDTH_MODE_CONTAINER } from "../lib/tableWidthModeConstants";

import { type BaseTableLayout } from "./baseTableLayoutTypes";
import { type BaseTableProps } from "./baseTableTypes";

type UseBaseTableLayoutOptions<TData extends object> = Pick<
	BaseTableProps<TData>,
	"table" | "columnState" | "columnSizingUnit" | "tableWidth"
>;

/** Учитывает состояние колонок и замену definitions при стабильном экземпляре TanStack. */
export function useBaseTableLayout<TData extends object>({
	table,
	columnState,
	columnSizingUnit,
	tableWidth
}: UseBaseTableLayoutOptions<TData>): BaseTableLayout<TData> {
	// Этот массив меняет identity при замене definitions, даже когда table и columnState сохраняются.
	const leafColumns = table.getAllLeafColumns();
	const columns = useMemo(
		() => (leafColumns.length > 0 ? buildBaseTableColumnLayout(table, columnState, columnSizingUnit) : []),
		[table, columnState, columnSizingUnit, leafColumns]
	);

	const columnIds = useMemo(() => columns.map((column) => column.id), [columns]);
	const columnIndexById = useMemo(() => new Map(columnIds.map((id, index) => [id, index])), [columnIds]);

	const startPinnedOffsets = useMemo(
		() => (columns.length > 0 ? getStartPinnedColumnOffsets(table, columnState, columnSizingUnit) : {}),
		[table, columnState, columnSizingUnit, columns]
	);
	const lastPinnedColumnId = columns.filter(({ column }) => column.getIsPinned() === "start").at(-1)?.id;

	const width = useMemo(() => {
		if (tableWidth === TABLE_WIDTH_MODE_COLUMNS) {
			return resolveTableColumnsWidth(columns.map((column) => column.width));
		}

		return tableWidth === TABLE_WIDTH_MODE_CONTAINER ? "100%" : undefined;
	}, [columns, tableWidth]);

	return { columns, columnIds, columnIndexById, startPinnedOffsets, lastPinnedColumnId, width };
}
