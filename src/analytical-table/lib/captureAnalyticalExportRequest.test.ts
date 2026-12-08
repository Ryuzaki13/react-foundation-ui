import { type AnalyticalGroupingLevel } from "@ryuzaki13/react-foundation-lib/analytical-table";
import { describe, expect, it, vi } from "vitest";

import { testColumns, testSnapshot } from "../test-fixtures/analyticalTableTestData";
import { type AnalyticalTableColumn } from "../types/columns";
import { type AnalyticalTableProps } from "../types/props";
import { type AnalyticalTableState } from "../types/state";

import { captureAnalyticalExportRequest } from "./captureAnalyticalExportRequest";

describe("настройки запроса выгрузки", () => {
	it("сохраняет подписи группировок перед видимыми колонками, функции расчёта и независимый снимок настроек", () => {
		const keyColumnIds = ["unitId"];
		const displayColumnIds = ["unit", "region"];
		const grouping: AnalyticalGroupingLevel & { showAsColumn: boolean } = {
			id: "unit",
			keyColumnIds,
			displayColumnIds,
			showAsColumn: false
		};
		const filterValue = ["Альфа", "Бета"];
		const dependencies = ["amount", "cost"];
		const compute = vi.fn(() => 7);
		const aggregate = vi.fn(() => ({ amount: 10 }));
		const formatting = { version: 1 as const, plan: { steps: [] } };
		const columns: AnalyticalTableColumn[] = [...testColumns, { id: "computed", calculate: { dependencies, compute }, formatting }];
		const props: AnalyticalTableProps = {
			snapshot: testSnapshot,
			columns,
			dataFields: [{ id: "region", label: "Регион" }],
			aggregation: { aggregate, grandTotalsScope: "all" },
			showGrandTotals: false,
			grandTotalsLabel: "Всего"
		};
		const state: AnalyticalTableState = {
			grouping: [grouping],
			filters: [{ id: "name", operator: "in", value: filterValue }],
			sorting: [{ id: "amount", desc: true }],
			expandedRowIds: "all",
			columnWidths: { name: 300 }
		};
		const request = captureAnalyticalExportRequest(
			props,
			{ state, visibleColumns: [columns[2], columns[0], columns[1], columns[5]] },
			new AbortController().signal
		);

		expect(request.columns.map((column) => column.id)).toEqual(["unit", "region", "amount", "name", "computed"]);
		expect(request.state).toEqual({
			grouping: [{ id: "unit", keyColumnIds: ["unitId"], displayColumnIds: ["unit", "region"] }],
			filters: [{ id: "name", operator: "in", value: ["Альфа", "Бета"] }],
			sorting: [{ id: "amount", desc: true }]
		});
		expect(request).not.toHaveProperty("snapshot");
		expect(request).not.toHaveProperty("rows");
		expect(request.definition).toMatchObject({ aggregate, grandTotals: false, grandTotalsScope: "all" });
		expect(request.definition.columns.at(-1)?.calculate?.compute).toBe(compute);
		expect(request.grandTotalsLabel).toBe("Всего");
		expect(request.definition.columns.at(-1)).not.toBe(columns.at(-1));
		expect(request.columns.at(-1)?.formatting).toEqual(formatting);
		expect(request.columns.at(-1)?.formatting).not.toBe(formatting);
		expect(request.columns.at(-1)?.formatting?.plan).not.toBe(formatting.plan);
		expect(request.definition.columns.at(-1)?.calculate?.dependencies).not.toBe(dependencies);

		keyColumnIds.push("otherId");
		displayColumnIds.push("otherName");
		filterValue.push("Новый фильтр");
		dependencies.push("otherMeasure");
		columns.push({ id: "later" });

		expect(request.state.grouping?.[0]?.keyColumnIds).toEqual(["unitId"]);
		expect(request.state.grouping?.[0]?.displayColumnIds).toEqual(["unit", "region"]);
		expect(request.state.filters?.[0]?.value).toEqual(["Альфа", "Бета"]);
		expect(request.definition.columns.at(-1)?.calculate?.dependencies).toEqual(["amount", "cost"]);
		expect(request.definition.columns.at(-1)?.id).toBe("computed");
		expect(compute).not.toHaveBeenCalled();
		expect(aggregate).not.toHaveBeenCalled();
	});

	it("использует ключ без отдельной подписи и сообщает об отсутствующем descriptor вместо подмены подписи technical ID", () => {
		const props: AnalyticalTableProps = { snapshot: testSnapshot, columns: testColumns };
		const signal = new AbortController().signal;
		const request = captureAnalyticalExportRequest(
			props,
			{ state: { grouping: [{ id: "name", keyColumnIds: ["name"] }] }, visibleColumns: [testColumns[2]] },
			signal
		);
		expect(request.columns.map((column) => column.id)).toEqual(["name", "amount"]);
		expect(() =>
			captureAnalyticalExportRequest(
				props,
				{ state: { grouping: [{ id: "unit", keyColumnIds: ["unitId"], displayColumnIds: ["missingName"] }] }, visibleColumns: [] },
				signal
			)
		).toThrow("Не описан столбец «missingName» для выгрузки.");
	});
});
