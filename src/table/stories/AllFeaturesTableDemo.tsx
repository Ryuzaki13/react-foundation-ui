import { useCallback, useMemo, useState } from "react";

import { type FoundationTableColumn } from "@ryuzaki13/react-foundation-lib/table";

import { Button } from "../../button";
import { ContextMenu } from "../../context-menu";
import { type StoryArgsUpdater } from "../../development/storybook/createControlledStoryRender";
import { FlexContainer } from "../../flex";
import { TableSortingMenuItems, type TableSortingMenuAction } from "../../table-sorting";
import { type TableProps } from "../model/tableTypes";

import { BatchSortingContext, nextBatchSort, sortTableBatches, type BatchSort, type DealFormattingRow } from "./tableBatchSorting";
import { TableStoryCanvas } from "./TableStoryCanvas";

export type AllFeaturesTableArgs = TableProps<DealFormattingRow> & {
	readonly dataState: "ready" | "loading" | "fetching" | "empty";
};

type AllFeaturesTableDemoProps = {
	readonly args: AllFeaturesTableArgs;
	readonly updateArgs: StoryArgsUpdater<AllFeaturesTableArgs>;
};

const PAGE_SIZE = 12;

/** Управляет конечным локальным набором партий так же, как потребитель при постраничной загрузке. */
export function AllFeaturesTableDemo({ args, updateArgs }: AllFeaturesTableDemoProps) {
	const { data, dataState, ...tableArgs } = args;
	const [limit, setLimit] = useState(PAGE_SIZE);
	const [activeId, setActiveId] = useState<string>();
	const [sort, setSort] = useState<BatchSort>();

	const total = data?.length ?? 0;
	const showRows = dataState === "ready" || dataState === "fetching";

	// Сначала упорядочиваем все партии, иначе каждая догруженная страница получит отдельную сортировку.
	const orderedRows = useMemo(() => (sort && data ? sortTableBatches(data, sort) : data), [data, sort]);
	const visibleRows = useMemo(() => (showRows ? orderedRows?.slice(0, limit) : undefined), [orderedRows, limit, showRows]);

	const changeSort = useCallback((column: FoundationTableColumn<DealFormattingRow>, action?: TableSortingMenuAction) => {
		setSort((current) => nextBatchSort(current, column, action));
	}, []);

	const loadNextPage = useCallback(() => {
		setLimit((current) => Math.min(current + PAGE_SIZE, total));
	}, [total]);

	return (
		<FlexContainer column gap="sm">
			<p>
				Перетаскивайте партии за ручку, а колонки за заголовок. Нажмите заголовок для сортировки. Правой кнопкой мыши или Shift+F10
				можно выбрать направление в меню.
			</p>
			<FlexContainer wrap align="center" gap="md">
				<output>
					Показано {visibleRows?.length ?? 0} из {dataState === "empty" ? 0 : total}
				</output>
				{showRows && args.selectionMode === "multi" && <output>Выбрано {args.selectedRowIds?.length ?? 0}</output>}
				{showRows && activeId && <output>Последняя активированная партия {activeId}</output>}
				{sort && <Button onClick={() => setSort(undefined)}>Сбросить сортировку</Button>}
				{Object.values(args.columnVisibility ?? {}).includes(false) && (
					<Button onClick={() => updateArgs({ columnVisibility: {} })}>Показать все колонки</Button>
				)}
			</FlexContainer>
			<div style={{ height: "22em", maxWidth: "72em" }}>
				<BatchSortingContext value={{ sort, changeSort }}>
					<TableStoryCanvas
						args={{
							...tableArgs,
							data: visibleRows,
							isLoading: dataState === "loading",
							isFetching: dataState === "fetching",
							onReachEnd: dataState === "ready" && limit < total ? loadNextPage : undefined,
							onRowClick: (row) => {
								setActiveId(row.id);
								args.onRowClick?.(row);
							},
							rowReordering: {
								disabled: Boolean(sort),
								// Таблица возвращает только загруженные строки. Сохраняем ещё не показанный хвост при перестановке.
								onReorder: (rows) => updateArgs({ data: [...rows, ...(data?.slice(limit) ?? [])] })
							},
							renderHeaderContextMenu: ({ column }) =>
								column.columns.length === 0 && (
									<>
										<TableSortingMenuItems onSelect={(action) => changeSort(column, action)} />
										<ContextMenu.Separator />
										<ContextMenu.Item onSelect={() => column.pin(column.getIsPinned() ? false : "start")}>
											{column.getIsPinned() ? "Открепить колонку" : "Закрепить слева"}
										</ContextMenu.Item>
										<ContextMenu.Item disabled={!column.getCanHide()} onSelect={() => column.toggleVisibility(false)}>
											Скрыть колонку
										</ContextMenu.Item>
									</>
								)
						}}
						updateArgs={(next) => {
							if (next.selectedRowIds && args.selectionMode === "multi") {
								// После сортировки выбранная партия может оказаться на ещё не показанной странице.
								const visibleIds = new Set(visibleRows?.map((row) => row.id));
								const offscreenIds = args.selectedRowIds?.filter((id) => !visibleIds.has(id)) ?? [];

								updateArgs({ ...next, selectedRowIds: [...offscreenIds, ...next.selectedRowIds] });
								return;
							}

							updateArgs(next);
						}}
					/>
				</BatchSortingContext>
			</div>
		</FlexContainer>
	);
}
