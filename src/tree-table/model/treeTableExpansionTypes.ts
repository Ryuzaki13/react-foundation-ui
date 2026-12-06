/** Состояние раскрытия привязано к составу доступных ID, а не к identity снимка данных. */
export type TreeTableExpansionState = {
	readonly availableRowIds: readonly string[];
	readonly initialized: boolean;
	readonly expandedRowIds: readonly string[];
};
