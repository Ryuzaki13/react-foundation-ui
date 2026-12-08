import { type AnalyticalTableDefinition, type AnalyticalViewState } from "@ryuzaki13/react-foundation-lib/analytical-table";

import { type AnalyticalTableColumn } from "./columns";

/** Настройки одной выгрузки. Свежие строки загружает host; экранный snapshot сюда не входит. */
export type AnalyticalTableExportRequest<T = unknown> = {
	readonly definition: AnalyticalTableDefinition<T>;
	readonly state: Omit<AnalyticalViewState, "expandedRowIds">;
	/** Поля подписи группировки, затем видимые колонки, без повторов. */
	readonly columns: readonly AnalyticalTableColumn<T>[];
	readonly signal: AbortSignal;
	/** React-содержимое заголовка не преобразуется в текст автоматически. */
	readonly grandTotalsLabel?: string;
};
