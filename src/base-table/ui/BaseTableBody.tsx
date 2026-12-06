import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { type useDndSortableSensors } from "@ryuzaki13/react-foundation-lib/hooks";

import { LoadingMessage, NoData } from "../../misc";
import { Sortable } from "../../sortable";
import { type BaseTableLayout } from "../model/baseTableLayoutTypes";
import { type BaseTableProps } from "../model/baseTableTypes";

import { BaseTableRow } from "./BaseTableRow";

type BaseTableBodyProps<TData extends object> = Pick<
	BaseTableProps<TData>,
	| "table"
	| "isLoading"
	| "isFetching"
	| "selectionMode"
	| "selectionIndicatorColumnId"
	| "rowReordering"
	| "onActivateRow"
	| "isRowInteractive"
	| "interactiveElementSelector"
	| "getRowClassName"
	| "getCellClassName"
	| "getCellStyle"
	| "getCellLayout"
	| "renderCellContent"
> & {
	readonly layout: BaseTableLayout<TData>;
	readonly sensors: ReturnType<typeof useDndSortableSensors>;
};

/** Собирает строки и состояние запроса внутри tbody, в том числе при скрытии всех колонок. */
export function BaseTableBody<TData extends object>({
	table,
	layout,
	sensors,
	isLoading,
	isFetching,
	rowReordering,
	...rowProps
}: BaseTableBodyProps<TData>) {
	const rows = table.getRowModel().rows;
	const hasRows = rows.length > 0;
	const showLoading = isFetching || (!hasRows && isLoading);
	const content = rows.map((row) => <BaseTableRow key={row.id} row={row} layout={layout} rowReordering={rowReordering} {...rowProps} />);

	return (
		<tbody>
			{rowReordering ? (
				<Sortable.Root sensors={sensors} modifiers={[restrictToVerticalAxis]} onDragEnd={rowReordering.onDragEnd}>
					<Sortable.Container
						containerId={rowReordering.containerId ?? "base-table-body"}
						items={rows.map((row) => row.id)}
						layout="vertical">
						{content}
					</Sortable.Container>
				</Sortable.Root>
			) : (
				content
			)}

			{(showLoading || !hasRows) && (
				<tr>
					<td colSpan={Math.max(layout.columns.length, 1)}>{showLoading ? <LoadingMessage /> : <NoData />}</td>
				</tr>
			)}
		</tbody>
	);
}
