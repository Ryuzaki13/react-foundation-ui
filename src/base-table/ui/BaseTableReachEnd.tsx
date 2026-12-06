import { useRef } from "react";

import { useTableReachEnd, type TableReachEndOptions } from "../model/useTableReachEnd";

import styles from "./BaseTable.module.scss";

export type BaseTableReachEndProps = Omit<TableReachEndOptions, "sentinelRef">;

/** Общий маркер догрузки внутри Scrollable; сохраняет подписку при обычных рендерах адаптера. */
export function BaseTableReachEnd(props: BaseTableReachEndProps) {
	const sentinelRef = useRef<HTMLDivElement | null>(null);

	useTableReachEnd({ ...props, sentinelRef });

	return props.onReachEnd ? <div ref={sentinelRef} className={styles.reachEndSentinel} aria-hidden="true" /> : null;
}
