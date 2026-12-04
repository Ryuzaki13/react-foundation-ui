import { createContext } from "react";

import { compileTableFormula } from "@ryuzaki13/react-foundation-lib/formulas";
import { compareStrings } from "@ryuzaki13/react-foundation-lib/string-comparison";
import { getTableColumnFormattingMeta, type FoundationTableColumn } from "@ryuzaki13/react-foundation-lib/table";

import { type TableSortDirection, type TableSortingMenuAction } from "../../table-sorting";
import { TABLE_SORT_ASC, TABLE_SORT_CLEAR, TABLE_SORT_DESC } from "../../table-sorting/tableSortingConstants";

export type DealFormattingRow = {
	id: string;
	product: string;
	purchasePrice: number;
	salePrice: number;
	healthScore: number;
	pendingAmount: number;
	createdAt: string;
	totalAmount: number;
};

type BatchColumn = FoundationTableColumn<DealFormattingRow>;
export type BatchSort = { readonly column: BatchColumn; readonly direction: TableSortDirection };

export const BatchSortingContext = createContext<{
	readonly sort: BatchSort | undefined;
	readonly changeSort: (column: BatchColumn, action?: TableSortingMenuAction) => void;
} | null>(null);

/** Клик перебирает направления и ручной порядок. Меню сразу выбирает нужное действие. */
export function nextBatchSort(current: BatchSort | undefined, column: BatchColumn, action?: TableSortingMenuAction): BatchSort | undefined {
	const previous = current?.column.id === column.id ? current.direction : undefined;
	const next =
		action ?? (previous === TABLE_SORT_ASC ? TABLE_SORT_DESC : previous === TABLE_SORT_DESC ? TABLE_SORT_CLEAR : TABLE_SORT_ASC);

	return next === TABLE_SORT_CLEAR ? undefined : { column, direction: next };
}

/** Сравнивает исходные значения. Для вычисляемой колонки берёт ту же формулу, которая отображается в ячейке. */
export function sortTableBatches(rows: readonly DealFormattingRow[], { column, direction }: BatchSort): DealFormattingRow[] {
	const formatting = getTableColumnFormattingMeta(column.columnDef);
	const formula = formatting?.formulaId
		? compileTableFormula({ formulaId: formatting.formulaId, keys: formatting.formulaDependencies })
		: undefined;
	const values = rows.map((row, index) => {
		const result = formula?.ok ? formula.execute(row) : undefined;
		const value = result?.ok ? result.value : column.accessorFn?.(row, index);

		return { row, value };
	});

	values.sort((left, right) => {
		const comparison =
			typeof left.value === "number" && typeof right.value === "number"
				? left.value - right.value
				: compareStrings(String(left.value ?? ""), String(right.value ?? ""));

		return direction === TABLE_SORT_DESC ? -comparison : comparison;
	});

	return values.map(({ row }) => row);
}
