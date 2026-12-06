import { type CSSProperties, type ReactNode, type Ref } from "react";

import { type DragEndEvent, type UniqueIdentifier } from "@dnd-kit/core";
import { type FormattersPipelineDisplayValue } from "@ryuzaki13/react-foundation-lib/formatters";
import {
	type FoundationTableCell,
	type FoundationTableHeader,
	type FoundationTableInstance,
	type FoundationTableRow,
	type TableColumnMeta,
	type TableColumnSizingUnit,
	type TableSelectionMode
} from "@ryuzaki13/react-foundation-lib/table";

import { type BaseTableColumnState } from "../lib/columnPinning";
import { type BaseTableCellLayout } from "../lib/mergeDuplicates";
import { TABLE_WIDTH_MODE_AUTO, TABLE_WIDTH_MODE_COLUMNS, TABLE_WIDTH_MODE_CONTAINER } from "../lib/tableWidthModeConstants";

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
	/** Колонка бокового индикатора выбранной строки; адаптер выбирает первую видимую или tree-колонку. */
	selectionIndicatorColumnId?: string;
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
