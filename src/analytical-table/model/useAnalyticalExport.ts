import { useEffect, useRef, useState } from "react";

import { projectAnalyticalTableExport } from "@ryuzaki13/react-foundation-lib/analytical-table";

import { captureAnalyticalExportRequest } from "../lib/captureAnalyticalExportRequest";
import { formatAnalyticalCell } from "../lib/formatAnalyticalCell";
import { formatAnalyticalTotal } from "../lib/formatAnalyticalTotal";
import { type AnalyticalTableProps, type AnalyticalTableRuntime } from "../types/analyticalTable";

/** Команда принадлежит одной области toolbar: её размонтирование отзывает запрос, но не пересчитывает данные. */
export function useAnalyticalExport<T>(props: AnalyticalTableProps<T>, runtime: AnalyticalTableRuntime<T>) {
	const [isExporting, setIsExporting] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const active = useRef<AbortController | null>(null);

	useEffect(() => {
		return () => {
			const previous = active.current;
			active.current = null;
			previous?.abort();
		};
	}, []);

	const exportData = async () => {
		if ((!props.onExportRequest && !props.onExport) || active.current) return;

		const controller = new AbortController();
		active.current = controller;
		setIsExporting(true);
		setError(null);

		try {
			if (props.onExportRequest) {
				await props.onExportRequest(captureAnalyticalExportRequest(props, runtime, controller.signal));
				return;
			}

			// Существующий callback сохраняет опубликованный display-контракт.
			const projection = projectAnalyticalTableExport<T>({
				model: runtime.model,
				columns: runtime.visibleColumns.map((column) => ({
					id: column.id,
					label: column.label,
					formatTotal: () =>
						runtime.model.grandTotals
							? formatAnalyticalTotal(column, runtime.model.grandTotals, runtime.formattingFields[column.id])
							: "",
					format: (_value, row) => formatAnalyticalCell(column, row, runtime.formattingFields[column.id])
				})),
				scope: "all",
				includeGroups: true,
				includeGrandTotals: props.showGrandTotals ?? true
			});
			await props.onExport?.(projection);
		} catch (cause) {
			if (active.current === controller && !controller.signal.aborted) {
				setError(cause instanceof Error ? cause.message : "Не удалось выгрузить таблицу.");
			}
		} finally {
			if (active.current === controller) {
				active.current = null;
				setIsExporting(false);
			}
		}
	};

	return { exportData, isExporting, error };
}
