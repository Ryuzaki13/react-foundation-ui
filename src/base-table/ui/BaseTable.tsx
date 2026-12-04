import {
	useCallback,
	useMemo,
	type CSSProperties,
	type KeyboardEvent as ReactKeyboardEvent,
	type MouseEvent as ReactMouseEvent,
	type ReactNode,
	type Ref
} from "react";

import { DragEndEvent, type UniqueIdentifier } from "@dnd-kit/core";
import { restrictToHorizontalAxis, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { useDndSortableSensors } from "@ryuzaki13/react-foundation-lib/hooks";
import {
	getTableColumnMeta,
	isTableInteractiveElement,
	patchTableColumnWidth,
	removeTableColumnWidth,
	resolveReorderedTableHeaderColumns,
	resolveTableColumnOrder,
	resolveTableColumnsWidth,
	type FoundationTableCell,
	type FoundationTableHeader,
	type FoundationTableInstance,
	type FoundationTableRow,
	type TableColumnMeta,
	type TableColumnSizingUnit,
	type TableSelectionMode
} from "@ryuzaki13/react-foundation-lib/table";
import { cn, handleKeyboardActivation } from "@ryuzaki13/react-foundation-lib/utils";
import { flexRender } from "@tanstack/react-table";

import { ContextMenu } from "../../context-menu";
import { GridContainer } from "../../grid";
import { LoadingMessage, NoData, Scrollable } from "../../misc";
import { getSortableReorderResult, Sortable } from "../../sortable";
import { BaseTableColumnState, buildBaseTableColumnLayout, getStartPinnedColumnOffsets } from "../lib/columnPinning";
import { BaseTableCellLayout } from "../lib/mergeDuplicates";
import { TABLE_SELECTION_MODE_NONE } from "../lib/tableSelectionConstants";
import { TABLE_WIDTH_MODE_AUTO, TABLE_WIDTH_MODE_COLUMNS, TABLE_WIDTH_MODE_CONTAINER } from "../lib/tableWidthModeConstants";

import styles from "./BaseTable.module.scss";
import { BaseTableHeaderCell } from "./BaseTableHeaderCell";

import type { FormattersPipelineDisplayValue } from "@ryuzaki13/react-foundation-lib/formatters";

/**
 * Аргументы кастомизации рендера ячейки базовой таблицы.
 */
export interface BaseTableCellRenderArgs<TData extends object> {
	row: FoundationTableRow<TData>;
	cell: FoundationTableCell<TData>;
	defaultContent: ReactNode;
	/**
	 * Display-модель ячейки после общего formatting runtime.
	 *
	 * BaseTable сам не форматирует значения, поэтому поле заполняют адаптеры
	 * `Table`/`TreeTable`. Слот может отсутствовать у низкоуровневых
	 * потребителей BaseTable.
	 */
	displayValue?: FormattersPipelineDisplayValue;
	columnMeta?: TableColumnMeta;
}

/** Низкоуровневый контракт DnD-строк для адаптеров `Table` поверх общего табличного каркаса. */
export interface BaseTableRowReordering {
	containerId?: UniqueIdentifier;
	disabled?: boolean;
	onDragEnd: (event: DragEndEvent) => void;
}

/**
 * Внутренний базовый рендерер таблицы.
 *
 * Не знает о плоских или древовидных данных и работает с уже подготовленным экземпляром TanStack Table.
 *
 * @NOTE: не для использования напрямую, это база для `Table` и `TreeTable`
 */
export interface BaseTableProps<TData extends object> {
	/** DOM-id нативного table, независимо от обёрток и идентификаторов строк. */
	id?: string;
	table: FoundationTableInstance<TData>;
	columnState: BaseTableColumnState;
	title?: string;
	isLoading?: boolean;
	isFetching?: boolean;
	className?: string;
	minHeight?: `${number}em` | `${number}%`;
	tableClassName?: string;
	/** Источник общей ширины; columns сохраняет определённые размеры col без перераспределения. */
	tableWidth?: typeof TABLE_WIDTH_MODE_AUTO | typeof TABLE_WIDTH_MODE_COLUMNS | typeof TABLE_WIDTH_MODE_CONTAINER;
	/** Единица sizing-state и resize minimum; по умолчанию px. */
	columnSizingUnit?: TableColumnSizingUnit;
	selectionMode?: TableSelectionMode;
	scrollableRef?: Ref<HTMLDivElement>;
	interactiveElementSelector?: string;
	onActivateRow?: (row: FoundationTableRow<TData>) => void;
	isRowInteractive?: (row: FoundationTableRow<TData>) => boolean;
	getRowClassName?: (row: FoundationTableRow<TData>) => string | undefined;
	getCellClassName?: (args: BaseTableCellRenderArgs<TData>) => string | undefined;
	getCellStyle?: (args: BaseTableCellRenderArgs<TData>) => CSSProperties | undefined;
	getCellLayout?: (args: BaseTableCellRenderArgs<TData>) => BaseTableCellLayout | undefined;
	renderCellContent?: (args: BaseTableCellRenderArgs<TData>) => ReactNode;
	/**
	 * Общий слот контекстного меню заголовка.
	 *
	 * BaseTable намеренно не знает про сортировку, группировку или доменные
	 * действия. Он только сохраняет единый доступный способ открыть меню для
	 * `Table` и `TreeTable`, а содержимое передает потребитель.
	 */
	renderHeaderContextMenu?: (header: FoundationTableHeader<TData>) => ReactNode;
	enableColumnResizing?: boolean;
	enableColumnReordering?: boolean;
	rowReordering?: BaseTableRowReordering;
	columnResizeMinWidth?: number;
	afterTableContent?: ReactNode;
}

/**
 * Объединяет header groups из pinned-start/center/pinned-end зон в единый порядок рендера.
 */
function resolveHeaderOrderIndex<TData extends object>(
	header: FoundationTableHeader<TData>,
	columnIndexById: ReadonlyMap<string, number>
): number {
	const indexes = header
		.getLeafHeaders()
		.map((leafHeader) => columnIndexById.get(leafHeader.column.id))
		.filter((index): index is number => typeof index === "number");

	return indexes.length ? Math.min(...indexes) : Number.MAX_SAFE_INTEGER;
}

function buildOrderedHeaderGroups<TData extends object>(
	table: FoundationTableInstance<TData>,
	columnIndexById: ReadonlyMap<string, number>
): FoundationTableHeader<TData>[][] {
	const startHeaderGroups = table.getStartHeaderGroups();
	const centerHeaderGroups = table.getCenterHeaderGroups();
	const endHeaderGroups = table.getEndHeaderGroups();
	const headerGroupCount = Math.max(startHeaderGroups.length, centerHeaderGroups.length, endHeaderGroups.length);

	return Array.from({ length: headerGroupCount }, (_, index) => {
		const headers = [
			...(startHeaderGroups[index]?.headers ?? []),
			...(centerHeaderGroups[index]?.headers ?? []),
			...(endHeaderGroups[index]?.headers ?? [])
		];

		return headers
			.filter((header) => {
				if (header.isPlaceholder) return true;

				return header.getLeafHeaders().some((leafHeader) => columnIndexById.has(leafHeader.column.id));
			})
			.sort((left, right) => resolveHeaderOrderIndex(left, columnIndexById) - resolveHeaderOrderIndex(right, columnIndexById));
	});
}

/**
 * Проверяет, что весь header целиком относится к pinned-start зоне.
 *
 * Смешанные grouped headers намеренно не переводятся в sticky-режим в первой итерации.
 */
function resolveHeaderPinnedStartState<TData extends object>(
	header: FoundationTableHeader<TData>,
	startPinnedOffsets: Readonly<Record<string, string>>,
	lastPinnedColumnId: string | undefined
): { isPinnedStart: boolean; insetInlineStart?: string; isPinnedBoundary: boolean } {
	const leafHeaders = header.getLeafHeaders();
	const leafColumnIds = leafHeaders.map((leafHeader) => leafHeader.column.id);
	const isPinnedStart = leafColumnIds.length > 0 && leafColumnIds.every((columnId) => columnId in startPinnedOffsets);

	if (!isPinnedStart) {
		return {
			isPinnedStart: false,
			isPinnedBoundary: false
		};
	}

	return {
		isPinnedStart: true,
		insetInlineStart: startPinnedOffsets[leafColumnIds[0]!] ?? "0px",
		isPinnedBoundary: Boolean(lastPinnedColumnId && leafColumnIds.includes(lastPinnedColumnId))
	};
}

function getCurrentLeafColumnOrder<TData extends object>(
	table: FoundationTableInstance<TData>,
	columnState: BaseTableColumnState
): string[] {
	const definedColumnIds = table.getAllLeafColumns().map((column) => column.id);

	return resolveTableColumnOrder({
		ids: definedColumnIds,
		order: columnState.columnOrder
	});
}

/**
 * Базовая таблица с общим UI-каркасом для Table и TreeTable.
 *
 * @NOTE: не для использования напрямую, это база для `Table` и `TreeTable`
 */
export function BaseTable<TData extends object>({
	id,
	table,
	columnState,
	title,
	isLoading,
	isFetching,
	className,
	minHeight = "15em",
	tableClassName,
	tableWidth = TABLE_WIDTH_MODE_AUTO,
	columnSizingUnit = "px",
	selectionMode = TABLE_SELECTION_MODE_NONE,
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
	enableColumnResizing = false,
	enableColumnReordering = false,
	rowReordering,
	columnResizeMinWidth,
	afterTableContent
}: BaseTableProps<TData>) {
	// Список TanStack меняет identity при замене column definitions. Одного стабильного table instance недостаточно.
	const leafColumns = table.getAllLeafColumns();
	const columnLayout = useMemo(
		() => (leafColumns.length > 0 ? buildBaseTableColumnLayout(table, columnState, columnSizingUnit) : []),
		[table, columnState, columnSizingUnit, leafColumns]
	);
	const columnsWidth = useMemo(
		() =>
			tableWidth === TABLE_WIDTH_MODE_COLUMNS
				? resolveTableColumnsWidth(columnLayout.map((column) => column.width))
				: tableWidth === TABLE_WIDTH_MODE_CONTAINER
					? "100%"
					: undefined,
		[columnLayout, tableWidth]
	);
	const visibleColumns = useMemo(() => columnLayout.map((column) => column.column), [columnLayout]);
	const visibleColumnIds = useMemo(() => columnLayout.map((column) => column.id), [columnLayout]);
	const visibleColumnIndexById = useMemo(() => new Map(visibleColumnIds.map((columnId, index) => [columnId, index])), [visibleColumnIds]);
	const visibleColumnIdSet = useMemo(() => new Set(visibleColumnIds), [visibleColumnIds]);
	const sensors = useDndSortableSensors({ activationDistance: 8 });
	const orderedHeaderGroups = buildOrderedHeaderGroups(table, visibleColumnIndexById);
	const startPinnedOffsets = getStartPinnedColumnOffsets(table, columnState, columnSizingUnit);
	const lastPinnedColumnId = visibleColumns.filter((column) => column.getIsPinned() === "start").at(-1)?.id;
	const pinnedStartColumnIds = useMemo(() => columnState.columnPinning.start ?? [], [columnState.columnPinning.start]);
	const pinnedStartColumnIdSet = useMemo(() => new Set(pinnedStartColumnIds), [pinnedStartColumnIds]);
	const rowModel = table.getRowModel();
	const rowIds = useMemo(() => rowModel.rows.map((row) => row.id), [rowModel.rows]);
	const hasTitle = Boolean(title);
	const hasRows = rowModel.rows.length > 0;
	const orderVisibleCells = useCallback(
		(cells: readonly FoundationTableCell<TData>[]) =>
			[...cells].sort(
				(left, right) =>
					(visibleColumnIndexById.get(left.column.id) ?? Number.MAX_SAFE_INTEGER) -
					(visibleColumnIndexById.get(right.column.id) ?? Number.MAX_SAFE_INTEGER)
			),
		[visibleColumnIndexById]
	);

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
			const reorder = getSortableReorderResult({
				event,
				items: visibleColumnIds
			});
			if (!reorder) return;

			const currentOrder = getCurrentLeafColumnOrder(table, columnState);
			const nextOrder = resolveReorderedTableHeaderColumns({
				order: currentOrder,
				headerIds: visibleColumnIds,
				pinnedIds: pinnedStartColumnIds,
				activeId: String(reorder.activeId),
				overId: String(reorder.overId)
			});

			if (!nextOrder) return;

			table.setColumnOrder(nextOrder);
		},
		[columnState, pinnedStartColumnIds, table, visibleColumnIds]
	);

	const renderHeaderContent = (header: FoundationTableHeader<TData>) => {
		if (header.isPlaceholder) return null;

		const content = flexRender(header.column.columnDef.header, header.getContext());
		const menu = renderHeaderContextMenu?.(header);

		if (!menu) {
			return content;
		}

		return (
			<ContextMenu>
				<ContextMenu.Trigger>
					<div className={styles.headerContextMenuTrigger} tabIndex={0}>
						{content}
					</div>
				</ContextMenu.Trigger>
				<ContextMenu.Content>{menu}</ContextMenu.Content>
			</ContextMenu>
		);
	};

	/**
	 * Обрабатывает клик по строке, не перехватывая вложенные интерактивные элементы.
	 */
	const handleRowClick = (event: ReactMouseEvent<HTMLTableRowElement>, row: FoundationTableRow<TData>) => {
		const interactive = isRowInteractive?.(row) ?? Boolean(onActivateRow);

		if (!interactive || !onActivateRow || isTableInteractiveElement(event.target, interactiveElementSelector)) {
			return;
		}

		onActivateRow(row);
	};

	/**
	 * Дублирует активацию строки для клавиатуры.
	 */
	const handleRowKeyDown = (event: ReactKeyboardEvent<HTMLTableRowElement>, row: FoundationTableRow<TData>) => {
		const interactive = isRowInteractive?.(row) ?? Boolean(onActivateRow);

		if (!interactive || !onActivateRow || isTableInteractiveElement(event.target, interactiveElementSelector)) {
			return;
		}

		handleKeyboardActivation(event, () => onActivateRow(row));
	};

	const renderBodyRow = (row: FoundationTableRow<TData>) => {
		const interactive = isRowInteractive?.(row) ?? Boolean(onActivateRow);
		const rowContent = orderVisibleCells([
			...row.getStartVisibleCells(),
			...row.getCenterVisibleCells(),
			...row.getEndVisibleCells()
		]).map((cell) => {
			const columnMeta = getTableColumnMeta(cell.column.columnDef);
			const defaultContent = flexRender(cell.column.columnDef.cell, cell.getContext());
			const renderArgs: BaseTableCellRenderArgs<TData> = {
				row,
				cell,
				defaultContent,
				columnMeta
			};
			const cellLayout = getCellLayout?.(renderArgs);
			const isPinnedStart = cell.column.getIsPinned() === "start";
			const isPinnedBoundary = cell.column.id === lastPinnedColumnId;
			const resolvedStyle = {
				...(columnMeta?.align ? { textAlign: columnMeta.align } : {}),
				...(isPinnedStart ? { insetInlineStart: startPinnedOffsets[cell.column.id] ?? "0px" } : {}),
				...(getCellStyle?.(renderArgs) ?? {})
			};

			return (
				<td
					key={cell.id}
					className={cn(
						styles.bodyCell,
						isPinnedStart && styles.bodyCellPinnedStart,
						isPinnedBoundary && styles.pinnedStartBoundary,
						cellLayout?.mergeWithNext && styles.bodyCellMergedWithNext,
						getCellClassName?.(renderArgs)
					)}
					style={resolvedStyle}>
					{cellLayout?.hideContent ? null : renderCellContent ? renderCellContent(renderArgs) : defaultContent}
				</td>
			);
		});
		const rowProps = {
			className: cn(
				styles.bodyRow,
				interactive && styles.bodyRowInteractive,
				row.getIsSelected() && styles.bodyRowSelected,
				getRowClassName?.(row)
			),
			"aria-selected": selectionMode !== TABLE_SELECTION_MODE_NONE ? row.getIsSelected() : undefined,
			tabIndex: interactive ? 0 : undefined,
			onClick: (event: ReactMouseEvent<HTMLTableRowElement>) => handleRowClick(event, row),
			onKeyDown: (event: ReactKeyboardEvent<HTMLTableRowElement>) => handleRowKeyDown(event, row)
		};

		return rowReordering ? (
			<Sortable.Item as="tr" key={row.id} id={row.id} disabled={rowReordering.disabled} {...rowProps}>
				{rowContent}
			</Sortable.Item>
		) : (
			<tr key={row.id} {...rowProps}>
				{rowContent}
			</tr>
		);
	};

	return (
		<GridContainer
			templateRows={hasTitle ? "auto 1fr" : "1fr"}
			className={cn("overflowHidden w100 h100", styles.root, className)}
			style={{ minHeight }}>
			{hasTitle && <h3 className="marginBottomXs">{title}</h3>}

			<div className="overflowHidden relative w100 h100">
				<Scrollable ref={scrollableRef} className="w100 h100">
					<>
						<table
							id={id}
							className={cn(styles.table, tableClassName)}
							style={columnsWidth ? { width: columnsWidth, tableLayout: "fixed" } : undefined}>
							<colgroup>
								{columnLayout.map((column) => (
									<col key={column.id} style={column.width ? { width: column.width } : undefined} />
								))}
							</colgroup>

							<thead className={cn("stickyTop", styles.head)}>
								{enableColumnReordering ? (
									<Sortable.Root
										sensors={sensors}
										modifiers={[restrictToHorizontalAxis]}
										onDragEnd={handleHeaderColumnDragEnd}>
										<Sortable.Container containerId="base-table-header" items={visibleColumnIds} layout="horizontal">
											{orderedHeaderGroups.map((headers, headerGroupIndex) => (
												<tr key={`header-group-${headerGroupIndex}`}>
													{headers.map((header) => {
														const { isPinnedStart, insetInlineStart, isPinnedBoundary } =
															resolveHeaderPinnedStartState(header, startPinnedOffsets, lastPinnedColumnId);
														const isDragDisabled =
															header.isPlaceholder ||
															!visibleColumnIdSet.has(header.column.id) ||
															pinnedStartColumnIdSet.has(header.column.id);

														return (
															<BaseTableHeaderCell
																key={header.id}
																header={header}
																isPinnedStart={isPinnedStart}
																insetInlineStart={insetInlineStart}
																isPinnedBoundary={isPinnedBoundary}
																isDragDisabled={isDragDisabled}
																enableColumnResizing={enableColumnResizing}
																enableColumnReordering={enableColumnReordering}
																columnResizeMinWidth={columnResizeMinWidth}
																columnSizingUnit={columnSizingUnit}
																renderHeaderContent={renderHeaderContent}
																onResizeColumn={handleResizeColumn}
																onResetColumnWidth={handleResetColumnWidth}
															/>
														);
													})}
												</tr>
											))}
										</Sortable.Container>
									</Sortable.Root>
								) : (
									orderedHeaderGroups.map((headers, headerGroupIndex) => (
										<tr key={`header-group-${headerGroupIndex}`}>
											{headers.map((header) => {
												const { isPinnedStart, insetInlineStart, isPinnedBoundary } = resolveHeaderPinnedStartState(
													header,
													startPinnedOffsets,
													lastPinnedColumnId
												);

												return (
													<BaseTableHeaderCell
														key={header.id}
														header={header}
														isPinnedStart={isPinnedStart}
														insetInlineStart={insetInlineStart}
														isPinnedBoundary={isPinnedBoundary}
														isDragDisabled
														enableColumnResizing={enableColumnResizing}
														enableColumnReordering={enableColumnReordering}
														columnResizeMinWidth={columnResizeMinWidth}
														columnSizingUnit={columnSizingUnit}
														renderHeaderContent={renderHeaderContent}
														onResizeColumn={handleResizeColumn}
														onResetColumnWidth={handleResetColumnWidth}
													/>
												);
											})}
										</tr>
									))
								)}
							</thead>

							<tbody>
								{rowReordering ? (
									<Sortable.Root
										sensors={sensors}
										modifiers={[restrictToVerticalAxis]}
										onDragEnd={rowReordering.onDragEnd}>
										<Sortable.Container
											containerId={rowReordering.containerId ?? "base-table-body"}
											items={rowIds}
											layout="vertical">
											{rowModel.rows.map(renderBodyRow)}
										</Sortable.Container>
									</Sortable.Root>
								) : (
									rowModel.rows.map(renderBodyRow)
								)}

								{isFetching && hasRows && (
									<tr>
										<td colSpan={Math.max(visibleColumns.length, 1)}>
											<LoadingMessage />
										</td>
									</tr>
								)}
							</tbody>
						</table>

						{afterTableContent}
					</>
				</Scrollable>

				<div className="absolute inset0 border" style={{ pointerEvents: "none", zIndex: 20 }}>
					{!isLoading && !isFetching && !hasRows && <NoData />}
					{isLoading && !hasRows && <LoadingMessage className="h100 w100" />}
				</div>
			</div>
		</GridContainer>
	);
}
