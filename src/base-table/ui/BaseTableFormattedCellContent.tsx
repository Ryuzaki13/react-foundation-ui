import { formatPipelineDisplayValue, type FormattersPipelineRowKind } from "@ryuzaki13/react-foundation-lib/formatters";
import { type TableFormulaRowData } from "@ryuzaki13/react-foundation-lib/formulas";

import { shouldUseTableFormatting, type TableFormattingSnapshot } from "../lib/formatting";
import { type BaseTableCellRenderArgs, type BaseTableProps } from "../model/baseTableTypes";

import { FormattedTableCell } from "./FormattedTableCell";

export type BaseTableFormattedCellContentProps<TData extends object> = {
	readonly args: BaseTableCellRenderArgs<TData>;
	readonly formatting: TableFormattingSnapshot;
	readonly rowData: object;
	readonly rowKind: FormattersPipelineRowKind;
	readonly renderCellContent?: BaseTableProps<TData>["renderCellContent"];
};

/** Сохраняет единый приоритет custom cell, общего форматирования и consumer-слота для обоих адаптеров. */
export function BaseTableFormattedCellContent<TData extends object>({
	args,
	formatting,
	rowData,
	rowKind,
	renderCellContent
}: BaseTableFormattedCellContentProps<TData>) {
	// Публичные строки допускают любой object. Runtime формул читает его поля как unknown;
	// адаптация индексируемого типа не копирует строку для каждой ячейки и не уточняет типы значений.
	const displayValue = formatPipelineDisplayValue({
		field: formatting.runtimeByColumnId[args.cell.column.id],
		rawValue: args.cell.getValue(),
		rowData: rowData as TableFormulaRowData,
		rowKind
	});
	const defaultContent = shouldUseTableFormatting({
		columnId: args.cell.column.id,
		runtimeByColumnId: formatting.runtimeByColumnId,
		customCellColumnIds: formatting.customCellColumnIds
	}) ? (
		<FormattedTableCell displayValue={displayValue} align={args.columnMeta?.align} />
	) : (
		args.defaultContent
	);

	return renderCellContent ? renderCellContent({ ...args, defaultContent, displayValue }) : defaultContent;
}
