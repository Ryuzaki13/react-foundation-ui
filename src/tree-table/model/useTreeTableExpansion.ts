import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";

import { arraysEqual } from "@ryuzaki13/react-foundation-lib/array";
import { type ExpandedState, type Updater } from "@tanstack/react-table";

import {
	createTreeTableExpansion,
	reconcileTreeTableExpansion,
	toTreeTableExpandedState,
	updateTreeTableExpansion
} from "../lib/treeTableExpansion";

type UseTreeTableExpansionOptions = {
	readonly availableRowIds: readonly string[];
	readonly initialExpandedRowIds: readonly string[];
	readonly onExpandedRowIdsChange?: (rowIds: string[]) => void;
};

type TreeTableExpansion = {
	readonly expanded: ExpandedState;
	readonly onExpandedChange: (updater: Updater<ExpandedState>) => void;
};

/** Согласует раскрытие с новым составом строк до commit, сохраняя выбор пользователя между снимками. */
export function useTreeTableExpansion({
	availableRowIds,
	initialExpandedRowIds,
	onExpandedRowIdsChange
}: UseTreeTableExpansionOptions): TreeTableExpansion {
	const [state, setState] = useState(() => createTreeTableExpansion(availableRowIds, initialExpandedRowIds));
	const availableRowsChanged = availableRowIds !== state.availableRowIds && !arraysEqual(availableRowIds, state.availableRowIds);

	if (availableRowsChanged) {
		setState(reconcileTreeTableExpansion(state, availableRowIds, initialExpandedRowIds));
	}

	const expanded = useMemo(() => toTreeTableExpandedState(state.expandedRowIds), [state.expandedRowIds]);
	const onExpandedChange = useCallback((updater: Updater<ExpandedState>) => {
		setState((current) => updateTreeTableExpansion(current, updater));
	}, []);
	const emitExpandedRowIdsChange = useEffectEvent((rowIds: readonly string[]) => {
		onExpandedRowIdsChange?.([...rowIds]);
	});
	const lastEmittedRowIds = useRef<readonly string[] | undefined>(undefined);

	useEffect(() => {
		// StrictMode повторяет setup эффекта; один и тот же снимок не является новым изменением раскрытия.
		if (lastEmittedRowIds.current === state.expandedRowIds) return;

		lastEmittedRowIds.current = state.expandedRowIds;
		emitExpandedRowIdsChange(state.expandedRowIds);
	}, [state.expandedRowIds]);

	return { expanded, onExpandedChange };
}
