import { useMemo } from "react";

import { type BaseTableColumnState } from "../lib/columnPinning";

import { useTableColumnOrder, type UseTableColumnOrderArgs, type UseTableColumnOrderResult } from "./useTableColumnOrder";
import { useTableColumnPinning, type UseTableColumnPinningArgs, type UseTableColumnPinningResult } from "./useTableColumnPinning";
import { useTableColumnSizing, type UseTableColumnSizingArgs, type UseTableColumnSizingResult } from "./useTableColumnSizing";
import {
	useTableColumnVisibility,
	type UseTableColumnVisibilityArgs,
	type UseTableColumnVisibilityResult
} from "./useTableColumnVisibility";

export type UseTableColumnStateOptions = UseTableColumnOrderArgs &
	UseTableColumnPinningArgs &
	UseTableColumnSizingArgs &
	UseTableColumnVisibilityArgs;

export type UseTableColumnStateResult = {
	readonly columnState: BaseTableColumnState;
	readonly onColumnOrderChange: UseTableColumnOrderResult["onColumnOrderChange"];
	readonly onColumnPinningChange: UseTableColumnPinningResult["onColumnPinningChange"];
	readonly onColumnSizingChange: UseTableColumnSizingResult["onColumnSizingChange"];
	readonly onColumnVisibilityChange: UseTableColumnVisibilityResult["onColumnVisibilityChange"];
};

/** Собирает общий контракт колонок Table и TreeTable поверх существующих controlled/uncontrolled моделей. */
export function useTableColumnState(options: UseTableColumnStateOptions): UseTableColumnStateResult {
	const { columnOrder, onColumnOrderChange } = useTableColumnOrder(options);
	const { columnPinning, onColumnPinningChange } = useTableColumnPinning(options);
	const { columnSizing, onColumnSizingChange } = useTableColumnSizing(options);
	const { columnVisibility, onColumnVisibilityChange } = useTableColumnVisibility(options);
	const columnState = useMemo<BaseTableColumnState>(
		() => ({ columnOrder, columnPinning, columnSizing, columnVisibility }),
		[columnOrder, columnPinning, columnSizing, columnVisibility]
	);

	return { columnState, onColumnOrderChange, onColumnPinningChange, onColumnSizingChange, onColumnVisibilityChange };
}
