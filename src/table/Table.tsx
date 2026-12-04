import { useEffect, useEffectEvent, useMemo, useRef } from "react";

import { type DragEndEvent } from "@dnd-kit/core";
import { moveArrayItem } from "@ryuzaki13/react-foundation-lib/array";
import { formatPipelineDisplayValue } from "@ryuzaki13/react-foundation-lib/formatters";
import { TableFormulaRowData } from "@ryuzaki13/react-foundation-lib/formulas";
import {
	foundationTableFeatures,
	useTableRowSelection,
	type FoundationTableRow,
	type TableColumnDef,
	type TableColumnOrderState,
	type TableColumnSizingState,
	type TableColumnSizingUnit,
	type TableColumnVisibilityState,
	type TableSelectionMode
} from "@ryuzaki13/react-foundation-lib/table";
import { useTable } from "@tanstack/react-table";

import {
	BaseTable,
	buildBaseTableMergedCellsLayout,
	buildTableFormattingSnapshot,
	FormattedTableCell,
	getOrderedVisibleLeafColumns,
	shouldUseTableFormatting,
	useTableColumnOrder,
	useTableColumnPinning,
	useTableColumnSizing,
	useTableColumnVisibility,
	type BaseTableColumnState,
	type BaseTableProps,
	type TableColumnPinningState
} from "../base-table";
import { TABLE_SELECTION_MODE_NONE, TABLE_SELECTION_MODE_MULTI } from "../base-table/lib/tableSelectionConstants";
import {
	type TABLE_WIDTH_MODE_AUTO,
	type TABLE_WIDTH_MODE_COLUMNS,
	type TABLE_WIDTH_MODE_CONTAINER
} from "../base-table/lib/tableWidthModeConstants";
import { getSortableReorderResult } from "../sortable";

import styles from "./Table.module.scss";

/**
 * Возвращает индекс как строковый id, если внешний id не передан.
 */
function defaultGetRowId<TData>(_row: TData, index: number): string {
	return String(index);
}

/** Управляемая перестановка строк; визуальную ручку потребитель размещает в нужной колонке через `Sortable.DragHandle`. */
export interface TableRowReordering<TData extends object> {
	disabled?: boolean;
	onReorder: (rows: readonly TData[]) => void;
}

/**
 * Пропсы компонента Table.
 *
 * Компонент предназначен для плоских данных и по API осознанно сближен с TreeTable.
 */
export interface TableProps<TData extends object> {
	/** DOM-id нативного table; не связан с getRowId и идентификаторами колонок. */
	id?: string;
	/**
	 * Необязательный заголовок над таблицей.
	 */
	title?: string;
	/**
	 * Признак первичной загрузки.
	 */
	isLoading?: boolean;
	/**
	 * Признак фоновой догрузки или обновления данных.
	 */
	isFetching?: boolean;
	/**
	 * Плоский источник строк.
	 */
	data: readonly TData[] | undefined | null;
	/**
	 * Описание колонок таблицы.
	 */
	columns: readonly TableColumnDef<TData>[];
	/**
	 * Режим выбора строк.
	 */
	selectionMode?: TableSelectionMode;
	/**
	 * Внешний список выбранных строк.
	 *
	 * Если передан, таблица синхронизирует визуальное выделение с этим набором id.
	 */
	selectedRowIds?: readonly string[];
	/**
	 * Стабильный идентификатор строки.
	 *
	 * Если не задан, используется индекс строки.
	 */
	getRowId?: (row: TData, index: number) => string;
	/**
	 * Дополнительный CSS-класс корневого контейнера.
	 */
	className?: string;
	minHeight?: `${number}em` | `${number}%`;
	/**
	 * Дополнительный CSS-класс тега `table`.
	 */
	tableClassName?: string;
	/**
	 * Внешнее controlled-состояние видимости колонок.
	 */
	columnVisibility?: TableColumnVisibilityState;
	/**
	 * Стартовое uncontrolled-состояние видимости колонок.
	 */
	defaultColumnVisibility?: TableColumnVisibilityState;
	/**
	 * Внешнее controlled-состояние порядка колонок.
	 */
	columnOrder?: readonly string[];
	/**
	 * Стартовое uncontrolled-состояние порядка колонок.
	 */
	defaultColumnOrder?: readonly string[];
	/**
	 * Внешнее controlled-состояние ширин в columnSizingUnit (по умолчанию px).
	 */
	columnSizing?: TableColumnSizingState;
	/**
	 * Стартовое uncontrolled-состояние ширин в columnSizingUnit.
	 */
	defaultColumnSizing?: TableColumnSizingState;
	/** Единица sizing-state и columnResizeMinWidth. em масштабируется вместе со шрифтом таблицы. */
	columnSizingUnit?: TableColumnSizingUnit;
	/** Сумма определённых ширин колонок; auto и проценты сохраняют браузерную раскладку. */
	tableWidth?: typeof TABLE_WIDTH_MODE_AUTO | typeof TABLE_WIDTH_MODE_COLUMNS | typeof TABLE_WIDTH_MODE_CONTAINER;
	/**
	 * Внешнее controlled-состояние start-pinning для колонок.
	 */
	columnPinning?: TableColumnPinningState;
	/**
	 * Стартовое uncontrolled-состояние start-pinning для колонок.
	 */
	defaultColumnPinning?: TableColumnPinningState;
	/**
	 * Включает изменение ширины колонок через header-handle.
	 */
	enableColumnResizing?: boolean;
	/**
	 * Включает изменение порядка колонок через drag&drop заголовков.
	 */
	enableColumnReordering?: boolean;
	/**
	 * Включает вертикальную перестановку строк через `Sortable.DragHandle` в пользовательской колонке.
	 */
	rowReordering?: TableRowReordering<TData>;
	/**
	 * Минимальная ширина при resize в columnSizingUnit: по умолчанию 60px или 4em.
	 */
	columnResizeMinWidth?: number;
	/**
	 * Вызывается после изменения видимости колонок.
	 */
	onColumnVisibilityChange?: (state: TableColumnVisibilityState) => void;
	/**
	 * Вызывается после изменения порядка колонок.
	 */
	onColumnOrderChange?: (state: TableColumnOrderState) => void;
	/**
	 * Вызывается после изменения ширины колонок.
	 */
	onColumnSizingChange?: (state: TableColumnSizingState) => void;
	/**
	 * Вызывается после изменения start-pinning state.
	 */
	onColumnPinningChange?: (state: TableColumnPinningState) => void;
	/**
	 * Вызывается при активации строки кликом или клавиатурой.
	 */
	onRowClick?: (row: TData) => void;
	/**
	 * Вызывается после изменения выбранных строк.
	 */
	onRowSelectionChange?: (rows: TData[]) => void;
	/**
	 * Вызывается при достижении конца таблицы внутри scroll-контейнера.
	 */
	onReachEnd?: () => void;
	/**
	 * Позволяет запретить выбор отдельных строк.
	 */
	getRowCanSelect?: (row: TData) => boolean;
	/**
	 * Позволяет добавить CSS-класс для конкретной строки.
	 */
	getRowClassName?: (row: TData) => string | undefined;
	/**
	 * Контекстное меню заголовка колонки. Используется для общих runtime-действий
	 * вроде server sorting без встраивания доменной логики в shared-таблицу.
	 */
	renderHeaderContextMenu?: BaseTableProps<TData>["renderHeaderContextMenu"];
	/**
	 * Тонкая точка расширения содержимого ячейки поверх стандартного форматирования.
	 *
	 * В отличие от `column.cell`, этот слот не отключает общий formatting-runtime:
	 * `defaultContent` уже содержит отформатированное значение, если оно применимо.
	 */
	renderCellContent?: BaseTableProps<TData>["renderCellContent"];
}

/**
 * Плоская таблица на базе TanStack Table как React-альтернатива `sap.m.Table`.
 */
export function Table<TData extends object>({
	id,
	title,
	isLoading,
	isFetching,
	data,
	columns,
	selectionMode = TABLE_SELECTION_MODE_NONE,
	selectedRowIds,
	getRowId,
	className,
	minHeight,
	tableClassName,
	columnVisibility,
	defaultColumnVisibility,
	columnOrder,
	defaultColumnOrder,
	columnSizing,
	defaultColumnSizing,
	columnSizingUnit = "px",
	tableWidth,
	columnPinning,
	defaultColumnPinning,
	enableColumnResizing = false,
	enableColumnReordering = false,
	rowReordering,
	columnResizeMinWidth,
	onColumnVisibilityChange,
	onColumnOrderChange,
	onColumnSizingChange,
	onColumnPinningChange,
	onRowClick,
	onRowSelectionChange,
	onReachEnd,
	getRowCanSelect,
	getRowClassName,
	renderHeaderContextMenu,
	renderCellContent
}: TableProps<TData>) {
	const tableData = useMemo(() => data ?? [], [data]);
	const formattingSnapshot = useMemo(() => buildTableFormattingSnapshot(columns), [columns]);
	const resolveRowId = getRowId ?? defaultGetRowId<TData>;
	const rowById = useMemo(() => new Map(tableData.map((row, index) => [resolveRowId(row, index), row])), [resolveRowId, tableData]);
	const availableRowIds = useMemo(() => Array.from(rowById.keys()), [rowById]);
	const scrollableRef = useRef<HTMLDivElement | null>(null);
	const sentinelRef = useRef<HTMLDivElement | null>(null);

	const { rowSelection, activateRowSelection } = useTableRowSelection({
		availableRowIds,
		rowById,
		selectionMode,
		selectedRowIds,
		onRowSelectionChange
	});
	const { columnVisibility: resolvedColumnVisibility, onColumnVisibilityChange: handleColumnVisibilityChange } = useTableColumnVisibility(
		{
			columnVisibility,
			defaultColumnVisibility,
			onColumnVisibilityChange
		}
	);
	const { columnOrder: resolvedColumnOrder, onColumnOrderChange: handleColumnOrderChange } = useTableColumnOrder({
		columnOrder,
		defaultColumnOrder,
		onColumnOrderChange
	});
	const { columnSizing: resolvedColumnSizing, onColumnSizingChange: handleColumnSizingChange } = useTableColumnSizing({
		columnSizing,
		defaultColumnSizing,
		columnSizingUnit,
		columnResizeMinWidth,
		onColumnSizingChange
	});
	const { columnPinning: resolvedColumnPinning, onColumnPinningChange: handleColumnPinningChange } = useTableColumnPinning({
		columnPinning,
		defaultColumnPinning,
		onColumnPinningChange
	});
	const baseTableColumnState = useMemo<BaseTableColumnState>(
		() => ({
			columnOrder: resolvedColumnOrder,
			columnPinning: resolvedColumnPinning,
			columnSizing: resolvedColumnSizing,
			columnVisibility: resolvedColumnVisibility
		}),
		[resolvedColumnOrder, resolvedColumnPinning, resolvedColumnSizing, resolvedColumnVisibility]
	);

	const emitReachEnd = useEffectEvent(() => {
		onReachEnd?.();
	});

	useEffect(() => {
		if (!onReachEnd || !scrollableRef.current || !sentinelRef.current || isLoading) {
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[0];

				if (entry?.isIntersecting) {
					emitReachEnd();
				}
			},
			{
				root: scrollableRef.current,
				threshold: 0.1
			}
		);

		observer.observe(sentinelRef.current);

		return () => observer.disconnect();
	}, [isLoading, onReachEnd, tableData.length]);

	const table = useTable({
		features: foundationTableFeatures,
		data: tableData as TData[],
		columns: columns as TableColumnDef<TData>[],
		state: {
			columnOrder: resolvedColumnOrder,
			columnPinning: resolvedColumnPinning,
			columnSizing: resolvedColumnSizing,
			columnVisibility: resolvedColumnVisibility,
			rowSelection
		},
		onColumnOrderChange: handleColumnOrderChange,
		onColumnPinningChange: handleColumnPinningChange,
		onColumnSizingChange: handleColumnSizingChange,
		onColumnVisibilityChange: handleColumnVisibilityChange,
		getRowId: (row, index) => resolveRowId(row, index),
		enableMultiRowSelection: selectionMode === TABLE_SELECTION_MODE_MULTI,
		enableRowSelection: (row) => {
			if (selectionMode === TABLE_SELECTION_MODE_NONE) {
				return false;
			}

			return getRowCanSelect ? getRowCanSelect(row.original) : true;
		}
	});

	const visibleLeafColumns = getOrderedVisibleLeafColumns(table, baseTableColumnState);
	const rowModelRows = table.getRowModel().rows;
	const rowIds = useMemo(() => rowModelRows.map((row) => row.id), [rowModelRows]);
	const mergedCellLayout = useMemo(
		() =>
			buildBaseTableMergedCellsLayout({
				rows: rowModelRows,
				columns: visibleLeafColumns
			}),
		[rowModelRows, visibleLeafColumns]
	);
	const leadingColumnId = visibleLeafColumns[0]?.id;
	const handleRowDragEnd = (event: DragEndEvent) => {
		if (!rowReordering || rowReordering.disabled) return;

		const reorder = getSortableReorderResult({ event, items: rowIds });
		if (!reorder) return;

		rowReordering.onReorder(
			moveArrayItem(
				rowModelRows.map((row) => row.original),
				reorder.fromIndex,
				reorder.toIndex
			)
		);
	};

	/**
	 * Активирует строку: обновляет выбор в соответствии с режимом и вызывает внешний callback.
	 */
	const activateRow = (row: FoundationTableRow<TData>) => {
		activateRowSelection(row.id, row.getCanSelect());
		onRowClick?.(row.original);
	};

	return (
		<BaseTable
			id={id}
			table={table}
			columnState={baseTableColumnState}
			title={title}
			isLoading={isLoading}
			isFetching={isFetching}
			className={className}
			minHeight={minHeight}
			tableClassName={tableClassName}
			selectionMode={selectionMode}
			scrollableRef={scrollableRef}
			onActivateRow={selectionMode !== TABLE_SELECTION_MODE_NONE || onRowClick ? activateRow : undefined}
			isRowInteractive={(row) => Boolean(onRowClick || (selectionMode !== TABLE_SELECTION_MODE_NONE && row.getCanSelect()))}
			getRowClassName={(row) => getRowClassName?.(row.original)}
			getCellClassName={({ row, cell }) =>
				cell.column.id === leadingColumnId && row.getIsSelected() ? styles.selectedIndicatorCell : undefined
			}
			getCellLayout={({ cell }) => mergedCellLayout.get(cell.id)}
			renderHeaderContextMenu={renderHeaderContextMenu}
			enableColumnResizing={enableColumnResizing}
			enableColumnReordering={enableColumnReordering}
			rowReordering={
				rowReordering
					? {
							disabled: rowReordering.disabled,
							onDragEnd: handleRowDragEnd
						}
					: undefined
			}
			columnResizeMinWidth={columnResizeMinWidth}
			columnSizingUnit={columnSizingUnit}
			tableWidth={tableWidth}
			renderCellContent={(args) => {
				const displayValue = formatPipelineDisplayValue({
					field: formattingSnapshot.runtimeByColumnId[args.cell.column.id],
					rawValue: args.cell.getValue(),
					rowData: args.row.original as TableFormulaRowData,
					rowKind: "plain"
				});
				const defaultContent = !shouldUseTableFormatting({
					columnId: args.cell.column.id,
					runtimeByColumnId: formattingSnapshot.runtimeByColumnId,
					customCellColumnIds: formattingSnapshot.customCellColumnIds
				}) ? (
					args.defaultContent
				) : (
					<FormattedTableCell displayValue={displayValue} align={args.columnMeta?.align} />
				);

				if (renderCellContent) {
					return renderCellContent({
						...args,
						defaultContent,
						displayValue
					});
				}

				return defaultContent;
			}}
			afterTableContent={onReachEnd ? <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" /> : null}
		/>
	);
}
