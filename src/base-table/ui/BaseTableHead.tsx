import { type DragEndEvent } from "@dnd-kit/core";
import { restrictToHorizontalAxis } from "@dnd-kit/modifiers";
import { type useDndSortableSensors } from "@ryuzaki13/react-foundation-lib/hooks";
import { type FoundationTableInstance, type TableColumnSizingUnit } from "@ryuzaki13/react-foundation-lib/table";

import { Sortable } from "../../sortable";
import { buildOrderedBaseTableHeaderGroups } from "../lib/buildOrderedBaseTableHeaderGroups";
import { type BaseTableColumnState } from "../lib/columnPinning";
import { resolveBaseTableHeaderPinnedStartState } from "../lib/resolveBaseTableHeaderPinnedStartState";
import { type BaseTableLayout } from "../model/baseTableLayoutTypes";
import { type BaseTableProps } from "../model/baseTableTypes";

import styles from "./BaseTable.module.scss";
import { BaseTableHeaderCell } from "./BaseTableHeaderCell";

type BaseTableHeadProps<TData extends object> = {
	readonly table: FoundationTableInstance<TData>;
	readonly columnState: BaseTableColumnState;
	readonly layout: Pick<BaseTableLayout<TData>, "columnIds" | "columnIndexById" | "startPinnedOffsets" | "lastPinnedColumnId">;
	readonly sensors: ReturnType<typeof useDndSortableSensors>;
	readonly enableColumnResizing?: boolean;
	readonly enableColumnReordering?: boolean;
	readonly columnResizeMinWidth?: number;
	readonly columnSizingUnit: TableColumnSizingUnit;
	readonly renderHeaderContextMenu?: BaseTableProps<TData>["renderHeaderContextMenu"];
	readonly onResizeColumn: (columnId: string, width: number) => void;
	readonly onResetColumnWidth: (columnId: string) => void;
	readonly onDragEnd: (event: DragEndEvent) => void;
};

/** Шапка использует одну разметку для обычного режима и перестановки колонок. */
export function BaseTableHead<TData extends object>({
	table,
	columnState,
	layout,
	sensors,
	enableColumnResizing = false,
	enableColumnReordering = false,
	columnResizeMinWidth,
	columnSizingUnit,
	renderHeaderContextMenu,
	onResizeColumn,
	onResetColumnWidth,
	onDragEnd
}: BaseTableHeadProps<TData>) {
	const pinnedStartColumnIds = new Set(columnState.columnPinning.start);
	const headerGroups = buildOrderedBaseTableHeaderGroups(table, layout.columnIndexById);
	const rows = headerGroups.map((headers, groupIndex) => (
		<tr key={groupIndex}>
			{headers.map((header) => {
				const pinned = resolveBaseTableHeaderPinnedStartState(header, layout.startPinnedOffsets, layout.lastPinnedColumnId);
				const isDragDisabled =
					header.isPlaceholder || !layout.columnIndexById.has(header.column.id) || pinnedStartColumnIds.has(header.column.id);

				return (
					<BaseTableHeaderCell
						key={header.id}
						header={header}
						{...pinned}
						isDragDisabled={isDragDisabled}
						enableColumnResizing={enableColumnResizing}
						enableColumnReordering={enableColumnReordering}
						columnResizeMinWidth={columnResizeMinWidth}
						columnSizingUnit={columnSizingUnit}
						renderHeaderContextMenu={renderHeaderContextMenu}
						onResizeColumn={onResizeColumn}
						onResetColumnWidth={onResetColumnWidth}
					/>
				);
			})}
		</tr>
	));

	return (
		<thead className={styles.head}>
			{enableColumnReordering ? (
				<Sortable.Root sensors={sensors} modifiers={[restrictToHorizontalAxis]} onDragEnd={onDragEnd}>
					<Sortable.Container containerId="base-table-header" items={layout.columnIds} layout="horizontal">
						{rows}
					</Sortable.Container>
				</Sortable.Root>
			) : (
				rows
			)}
		</thead>
	);
}
