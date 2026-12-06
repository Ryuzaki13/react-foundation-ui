import { type FoundationTableHeader, type FoundationTableInstance } from "@ryuzaki13/react-foundation-lib/table";

/** Собирает шапку в том же порядке видимых колонок, который используют colgroup и строки данных. */
export function buildOrderedBaseTableHeaderGroups<TData extends object>(
	table: FoundationTableInstance<TData>,
	columnIndexById: ReadonlyMap<string, number>
): FoundationTableHeader<TData>[][] {
	const headerZones = [table.getStartHeaderGroups(), table.getCenterHeaderGroups(), table.getEndHeaderGroups()];
	const headerGroupCount = Math.max(...headerZones.map((groups) => groups.length));

	return Array.from({ length: headerGroupCount }, (_, groupIndex) => {
		const headers = headerZones.flatMap((groups) => groups[groupIndex]?.headers ?? []);

		return headers
			.map((header) => {
				const visibleLeafIndexes = header.getLeafHeaders().flatMap((leafHeader) => {
					const columnIndex = columnIndexById.get(leafHeader.column.id);

					return columnIndex === undefined ? [] : [columnIndex];
				});

				return {
					header,
					visible: header.isPlaceholder || visibleLeafIndexes.length > 0,
					order: visibleLeafIndexes.length > 0 ? Math.min(...visibleLeafIndexes) : Number.MAX_SAFE_INTEGER
				};
			})
			.filter(({ visible }) => visible)
			.sort((left, right) => left.order - right.order)
			.map(({ header }) => header);
	});
}
