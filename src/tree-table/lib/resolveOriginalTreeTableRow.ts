import { type FoundationTableRow } from "@ryuzaki13/react-foundation-lib/table";
import { type TreeTableRowNode } from "@ryuzaki13/react-foundation-lib/tree-table";

/** Возвращает исходный объект для внешних callbacks и formulas, не раскрывая служебное поле children. */
export function resolveOriginalTreeTableRow<TData extends object>(
	row: FoundationTableRow<TreeTableRowNode<TData>>,
	rowById: ReadonlyMap<string, TData>
): TData {
	return rowById.get(row.id) ?? row.original;
}
