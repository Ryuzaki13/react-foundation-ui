import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { testColumns, testSnapshot } from "../test-fixtures/analyticalTableTestData";
import { type AnalyticalTableExportRequest } from "../types/export";
import { type AnalyticalTableProps } from "../types/props";

import { useAnalyticalExport } from "./useAnalyticalExport";
import { useAnalyticalTableModel } from "./useAnalyticalTableModel";

describe("команда запроса выгрузки", () => {
	it("блокирует повторный синхронный вызов и отдаёт настройки свежему handler без display-проекции старых строк", async () => {
		let finish: (() => void) | undefined;
		const pending = new Promise<void>((resolve) => {
			finish = resolve;
		});
		const onExportRequest = vi.fn<(request: AnalyticalTableExportRequest) => Promise<void>>(() => pending);
		const onExport = vi.fn();
		const format = vi.fn(() => "Старое экранное значение");
		const props: AnalyticalTableProps = {
			snapshot: testSnapshot,
			columns: testColumns.map((column) => ({ ...column, format })),
			onExportRequest,
			onExport,
			grandTotalsLabel: <strong>Итого</strong>
		};
		const { result } = renderHook(() => useAnalyticalExport(props, useAnalyticalTableModel(props)));
		let operation: Promise<void> | undefined;

		act(() => {
			operation = result.current.exportData();
			void result.current.exportData();
		});

		expect(onExportRequest).toHaveBeenCalledOnce();
		expect(onExportRequest.mock.calls[0]?.[0]).not.toHaveProperty("rows");
		expect(onExportRequest.mock.calls[0]?.[0].grandTotalsLabel).toBeUndefined();
		expect(result.current.isExporting).toBe(true);
		expect(onExport).not.toHaveBeenCalled();
		expect(format).not.toHaveBeenCalled();

		await act(async () => {
			finish?.();
			await operation;
		});
		expect(result.current.isExporting).toBe(false);
		expect(result.current.error).toBeNull();
	});
});
