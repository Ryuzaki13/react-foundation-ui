import { arraysEqual } from "@ryuzaki13/react-foundation-lib/array";
import { functionalUpdate, type ExpandedState, type Updater } from "@tanstack/react-table";

import { type TreeTableExpansionState } from "../model/treeTableExpansionTypes";

/** Повторная перестановка тех же ID не меняет семантику раскрытия и не требует уведомления. */
function preserveExpandedRowIds(current: readonly string[], next: readonly string[]): readonly string[] {
	if (arraysEqual(current, next)) return current;

	const nextIds = new Set(next);

	return current.length === nextIds.size && current.every((id) => nextIds.has(id)) ? current : next;
}

/** Применяет defaults один раз для непустого снимка; пустой снимок открывает новую инициализацию. */
export function reconcileTreeTableExpansion(
	current: TreeTableExpansionState,
	availableRowIds: readonly string[],
	initialExpandedRowIds: readonly string[]
): TreeTableExpansionState {
	const available = new Set(availableRowIds);
	const persisted = current.expandedRowIds.filter((id) => available.has(id));
	const seeded = current.initialized
		? persisted
		: [...new Set([...persisted, ...initialExpandedRowIds.filter((id) => available.has(id))])];

	return {
		availableRowIds,
		initialized: availableRowIds.length > 0,
		expandedRowIds: preserveExpandedRowIds(current.expandedRowIds, seeded)
	};
}

/** Готовит SSR и первый клиентский рендер с одинаковым стартовым раскрытием. */
export function createTreeTableExpansion(
	availableRowIds: readonly string[],
	initialExpandedRowIds: readonly string[]
): TreeTableExpansionState {
	return reconcileTreeTableExpansion(
		{ availableRowIds: [], initialized: false, expandedRowIds: [] },
		availableRowIds,
		initialExpandedRowIds
	);
}

/** Преобразует канонический набор ID в controlled-состояние TanStack. */
export function toTreeTableExpandedState(rowIds: readonly string[]): ExpandedState {
	return Object.fromEntries(rowIds.map((id) => [id, true]));
}

/** Нормализует пользовательское действие, включая команду TanStack раскрыть все строки. */
export function updateTreeTableExpansion(current: TreeTableExpansionState, updater: Updater<ExpandedState>): TreeTableExpansionState {
	const expanded = functionalUpdate(updater, toTreeTableExpandedState(current.expandedRowIds));
	const available = new Set(current.availableRowIds);
	const nextIds = expanded === true ? current.availableRowIds : Object.keys(expanded).filter((id) => expanded[id] && available.has(id));
	const expandedRowIds = preserveExpandedRowIds(current.expandedRowIds, nextIds);

	return expandedRowIds === current.expandedRowIds ? current : { ...current, expandedRowIds };
}
