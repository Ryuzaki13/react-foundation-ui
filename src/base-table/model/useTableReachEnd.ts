import { useEffect, useEffectEvent, useMemo, useRef, type RefObject } from "react";

const REACH_END_INTERSECTION_THRESHOLD = 0.1;

export type TableReachEndOptions = {
	readonly scrollableRef: RefObject<HTMLDivElement | null>;
	readonly sentinelRef: RefObject<HTMLDivElement | null>;
	/** Стабильные ID загруженного источника, включая пока скрытых потомков дерева. */
	readonly rowIds: readonly string[];
	/** Источник для позиционных ID: immutable-объекты различают наборы одинаковой длины без предметного getRowId. */
	readonly sourceRows?: readonly object[];
	readonly isLoading?: boolean;
	readonly isFetching?: boolean;
	readonly onReachEnd?: () => void;
};

type TableSourceSnapshot = {
	readonly rows: readonly object[];
	readonly occurrences: ReadonlyMap<object, number>;
};

/** Подписывает sentinel на текущую scroll-область, не связывая lifecycle observer с identity callback. */
export function useTableReachEnd({
	scrollableRef,
	sentinelRef,
	rowIds,
	sourceRows,
	isLoading,
	isFetching,
	onReachEnd
}: TableReachEndOptions): void {
	const hasCallback = Boolean(onReachEnd);
	const busy = Boolean(isLoading || isFetching);
	// Перестановка прежних строк не является прогрессом загрузки. Каноническая копия
	// сохраняет входной порядок и исключает повторные подписки из-за identity снимка.
	const rowsKey = useMemo(() => JSON.stringify([...rowIds].sort()), [rowIds]);
	const sourceRowsKeyRef = useRef(rowsKey);
	const notifiedRowsKeyRef = useRef<string | undefined>(undefined);
	const sourceSnapshotRef = useRef<TableSourceSnapshot | undefined>(undefined);
	const emitReachEnd = useEffectEvent(() => {
		if (!onReachEnd || isLoading || isFetching || notifiedRowsKeyRef.current === rowsKey) return;

		notifiedRowsKeyRef.current = rowsKey;
		onReachEnd();
	});

	useEffect(() => {
		if (!hasCallback && !busy) {
			// Отключённая догрузка не удерживает источник и не пересчитывает его identity.
			sourceRowsKeyRef.current = rowsKey;
			notifiedRowsKeyRef.current = undefined;
			sourceSnapshotRef.current = undefined;
			return;
		}

		const previousSource = sourceSnapshotRef.current;
		let sourceChanged = false;

		if (!sourceRows) {
			sourceChanged = previousSource !== undefined;
			sourceSnapshotRef.current = undefined;
		} else if (sourceRows !== previousSource?.rows) {
			const occurrences = new Map<object, number>();

			for (const row of sourceRows) {
				occurrences.set(row, (occurrences.get(row) ?? 0) + 1);
			}

			// Повторы одного объекта допустимы при позиционных ID, поэтому важна и кратность.
			sourceChanged =
				previousSource?.occurrences.size !== occurrences.size ||
				Array.from(occurrences).some(([row, count]) => previousSource?.occurrences.get(row) !== count);
			sourceSnapshotRef.current = { rows: sourceRows, occurrences };
		}

		// Смена значений ID, а не identity массива, начинает новый источник/страницу.
		// Сброс учитывает и промежуточный пустой снимок во время загрузки.
		if (sourceChanged || sourceRowsKeyRef.current !== rowsKey) {
			sourceRowsKeyRef.current = rowsKey;
			notifiedRowsKeyRef.current = undefined;
		}

		if (!hasCallback) return;

		const root = scrollableRef.current;
		const target = sentinelRef.current;

		if (busy || !root || !target) return;

		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[0];

				if (!entry) return;

				if (!entry.isIntersecting) {
					notifiedRowsKeyRef.current = undefined;
					return;
				}

				emitReachEnd();
			},
			{ root, threshold: REACH_END_INTERSECTION_THRESHOLD }
		);

		observer.observe(target);

		// Завершение запроса без новых строк не является новым достижением конца:
		// повтор разрешает новый состав строк либо выход sentinel из видимой области.
		return () => observer.disconnect();
	}, [busy, hasCallback, rowsKey, sourceRows, scrollableRef, sentinelRef]);
}
