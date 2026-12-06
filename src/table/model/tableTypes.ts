import {
	type TableColumnDef,
	type TableColumnOrderState,
	type TableColumnSizingState,
	type TableColumnSizingUnit,
	type TableColumnVisibilityState,
	type TableSelectionMode
} from "@ryuzaki13/react-foundation-lib/table";

import { type BaseTableProps, type TableColumnPinningState } from "../../base-table";
import {
	type TABLE_WIDTH_MODE_AUTO,
	type TABLE_WIDTH_MODE_COLUMNS,
	type TABLE_WIDTH_MODE_CONTAINER
} from "../../base-table/lib/tableWidthModeConstants";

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
