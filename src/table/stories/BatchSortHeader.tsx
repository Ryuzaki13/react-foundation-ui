import { useContext } from "react";

import { type FoundationTableColumn } from "@ryuzaki13/react-foundation-lib/table";

import { Button } from "../../button";
import { TableSortIndicator } from "../../table-sorting";
import { TABLE_SORT_ASC } from "../../table-sorting/tableSortingConstants";

import { BatchSortingContext, type DealFormattingRow } from "./tableBatchSorting";

type BatchSortHeaderProps = {
	readonly column: FoundationTableColumn<DealFormattingRow>;
	readonly label: string;
};

/** Нативная кнопка даёт доступ к сортировке мышью и с клавиатуры. */
export function BatchSortHeader({ column, label }: BatchSortHeaderProps) {
	const sorting = useContext(BatchSortingContext);
	if (!sorting) return label;

	const direction = sorting.sort?.column.id === column.id ? sorting.sort.direction : undefined;
	const description = direction === TABLE_SORT_ASC ? "по возрастанию" : "по убыванию";

	return (
		<Button
			appearance="ghost"
			aria-label={direction ? `${label}, сортировка ${description}` : `Сортировать по колонке «${label}»`}
			onClick={() => sorting.changeSort(column)}
			icon={direction ? <TableSortIndicator direction={direction} /> : undefined}
			iconEnd>
			{label}
		</Button>
	);
}
