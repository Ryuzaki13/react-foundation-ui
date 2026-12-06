import { type BaseTableColumnLayoutItem } from "../lib/columnPinning";

/** Единый порядок и размеры колонок для colgroup, шапки и строк таблицы. */
export type BaseTableLayout<TData extends object> = {
	readonly columns: readonly BaseTableColumnLayoutItem<TData>[];
	readonly columnIds: readonly string[];
	readonly columnIndexById: ReadonlyMap<string, number>;
	readonly startPinnedOffsets: Readonly<Record<string, string>>;
	readonly lastPinnedColumnId: string | undefined;
	readonly width: string | undefined;
};
