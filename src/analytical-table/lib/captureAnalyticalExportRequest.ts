import { type AnalyticalGroupingLevel } from "@ryuzaki13/react-foundation-lib/analytical-table";
import { cloneFormattersPipelineConfig } from "@ryuzaki13/react-foundation-lib/formatters";

import { type AnalyticalTableColumn } from "../types/columns";
import { type AnalyticalTableExportRequest } from "../types/export";
import { type AnalyticalTableProps } from "../types/props";
import { type AnalyticalTableRuntime } from "../types/runtime";

/** UI-флаги уровня не влияют на состав свежей выборки. */
function captureGroupingLevel(level: AnalyticalGroupingLevel): AnalyticalGroupingLevel {
	return {
		id: level.id,
		label: level.label,
		keyColumnIds: [...level.keyColumnIds],
		displayColumnIds: level.displayColumnIds ? [...level.displayColumnIds] : undefined
	};
}

/** Функции определения сохраняются; изменяемые части конфигурации отделяются от будущих правок host. */
function captureColumn<T>(column: AnalyticalTableColumn<T>): AnalyticalTableColumn<T> {
	return {
		...column,
		formula: column.formula ? { ...column.formula, dependencies: [...column.formula.dependencies] } : undefined,
		calculate: column.calculate ? { ...column.calculate, dependencies: [...column.calculate.dependencies] } : undefined,
		grouping: column.grouping ? captureGroupingLevel(column.grouping) : undefined,
		formatting: cloneFormattersPipelineConfig(column.formatting)
	};
}

/** Фиксирует только конфигурацию команды: не читает модель строк и не исполняет display-форматтеры. */
export function captureAnalyticalExportRequest<T>(
	props: AnalyticalTableProps<T>,
	runtime: Pick<AnalyticalTableRuntime<T>, "state" | "visibleColumns">,
	signal: AbortSignal
): AnalyticalTableExportRequest<T> {
	const columns = props.columns.map(captureColumn);
	const dataFields = props.dataFields?.map(captureColumn);
	const columnsById = new Map([...columns, ...(dataFields ?? [])].map((column) => [column.id, column]));
	const grouping = runtime.state.grouping?.map(captureGroupingLevel);
	const exportColumnIds = new Set<string>();

	for (const level of grouping ?? []) {
		for (const id of level.displayColumnIds ?? level.keyColumnIds) exportColumnIds.add(id);
	}

	for (const column of runtime.visibleColumns) exportColumnIds.add(column.id);

	const exportColumns = [...exportColumnIds].map((id) => {
		const column = columnsById.get(id);
		if (!column) throw new Error(`Не описан столбец «${id}» для выгрузки.`);
		return column;
	});

	return {
		definition: {
			columns,
			dataFields,
			...props.aggregation,
			grandTotals: props.showGrandTotals ?? true
		},
		state: {
			grouping,
			sorting: runtime.state.sorting?.map((sort) => ({ ...sort })),
			filters: runtime.state.filters?.map((filter) => ({ ...filter, value: structuredClone(filter.value) }))
		},
		columns: exportColumns,
		signal,
		grandTotalsLabel: typeof props.grandTotalsLabel === "string" ? props.grandTotalsLabel : undefined
	};
}
