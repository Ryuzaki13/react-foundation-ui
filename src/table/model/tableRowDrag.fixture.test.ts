import { type DragEndEvent } from "@dnd-kit/core";

/** Создаёт событие внешней DnD-границы с настоящей формой sortable metadata, без подмены модели таблицы. */
export function createTableRowDragEndEvent(activeId: string, overId: string): DragEndEvent {
	const sortable = { containerId: "table-rows" };

	return {
		activatorEvent: new Event("pointerdown"),
		active: {
			id: activeId,
			data: { current: { sortable } },
			rect: { current: { initial: null, translated: null } }
		},
		collisions: null,
		delta: { x: 0, y: 0 },
		over: {
			id: overId,
			data: { current: { sortable } },
			rect: new DOMRect(),
			disabled: false
		}
	};
}
