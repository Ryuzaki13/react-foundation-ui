import { type FoundationTableHeader } from "@ryuzaki13/react-foundation-lib/table";

type BaseTableHeaderPinnedStartState = {
	readonly isPinnedStart: boolean;
	readonly insetInlineStart?: string;
	readonly isPinnedBoundary: boolean;
};

/** Смешанная группа остаётся обычной: закреплять можно только заголовок целиком внутри начальной зоны. */
export function resolveBaseTableHeaderPinnedStartState<TData extends object>(
	header: FoundationTableHeader<TData>,
	startPinnedOffsets: Readonly<Record<string, string>>,
	lastPinnedColumnId: string | undefined
): BaseTableHeaderPinnedStartState {
	const leafColumnIds = header.getLeafHeaders().map((leafHeader) => leafHeader.column.id);
	const firstLeafColumnId = leafColumnIds[0];

	if (firstLeafColumnId === undefined || !leafColumnIds.every((columnId) => columnId in startPinnedOffsets)) {
		return {
			isPinnedStart: false,
			isPinnedBoundary: false
		};
	}

	return {
		isPinnedStart: true,
		insetInlineStart: startPinnedOffsets[firstLeafColumnId],
		isPinnedBoundary: lastPinnedColumnId !== undefined && leafColumnIds.includes(lastPinnedColumnId)
	};
}
