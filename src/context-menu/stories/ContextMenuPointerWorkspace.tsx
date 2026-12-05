import { useRef, useState } from "react";

import { ContextMenu } from "../components/ContextMenu";
import { type ContextMenuTriggerProps } from "../components/ContextMenuTrigger";

const WORKSPACE_WIDTH = 480;
const WORKSPACE_HEIGHT = 260;
const MARKER_RADIUS = 12;
const RIGHT_POINTER_BUTTON = 2;
const RIGHT_POINTER_BUTTON_MASK = 2;
const INITIAL_MARKER = { x: WORKSPACE_WIDTH / 2, y: WORKSPACE_HEIGHT / 2 };

type WorkspaceDrag = {
	readonly pointerId: number;
	readonly pointerX: number;
	readonly pointerY: number;
	readonly markerX: number;
	readonly markerY: number;
};

export type ContextMenuPointerWorkspaceProps = Pick<ContextMenuTriggerProps, "pointerOpenTiming" | "contextMenuEventPhase"> & {
	onOpenChange?: (open: boolean) => void;
};

/** Подвижная SVG-поверхность показывает конкуренцию настоящего правого drag с меню, без зависимости от конкретного SDK. */
export function ContextMenuPointerWorkspace({ pointerOpenTiming, contextMenuEventPhase, onOpenChange }: ContextMenuPointerWorkspaceProps) {
	const [marker, setMarker] = useState(INITIAL_MARKER);
	const drag = useRef<WorkspaceDrag | null>(null);

	return (
		<div style={{ width: "min(32rem, calc(100vw - 2rem))", display: "grid", gap: "var(--space-md)" }}>
			<p>Перемещайте точку правой кнопкой мыши. Короткий правый клик открывает меню, а Shift+F10 вызывает его с клавиатуры.</p>
			<ContextMenu onOpenChange={onOpenChange}>
				<ContextMenu.Trigger pointerOpenTiming={pointerOpenTiming} contextMenuEventPhase={contextMenuEventPhase}>
					<div role="region" aria-label="Рабочая область с подвижной точкой">
						<svg
							viewBox={`0 0 ${WORKSPACE_WIDTH} ${WORKSPACE_HEIGHT}`}
							aria-hidden="true"
							style={{
								display: "block",
								width: "100%",
								border: "1px dashed var(--border-subtle)",
								borderRadius: "var(--radius-sm)",
								background: "var(--bg-surface)",
								cursor: "grab",
								touchAction: "none"
							}}
							onPointerDown={(event) => {
								if (event.button !== RIGHT_POINTER_BUTTON || event.pointerType === "touch") return;

								drag.current = {
									pointerId: event.pointerId,
									pointerX: event.clientX,
									pointerY: event.clientY,
									markerX: marker.x,
									markerY: marker.y
								};
								event.currentTarget.setPointerCapture(event.pointerId);
							}}
							onPointerMove={(event) => {
								const active = drag.current;
								if (!active || active.pointerId !== event.pointerId) return;
								if ((event.buttons & RIGHT_POINTER_BUTTON_MASK) === 0) {
									drag.current = null;
									return;
								}

								const bounds = event.currentTarget.getBoundingClientRect();
								const x = active.markerX + ((event.clientX - active.pointerX) * WORKSPACE_WIDTH) / bounds.width;
								const y = active.markerY + ((event.clientY - active.pointerY) * WORKSPACE_HEIGHT) / bounds.height;
								setMarker({
									x: Math.max(MARKER_RADIUS, Math.min(WORKSPACE_WIDTH - MARKER_RADIUS, x)),
									y: Math.max(MARKER_RADIUS, Math.min(WORKSPACE_HEIGHT - MARKER_RADIUS, y))
								});
							}}
							onPointerUp={(event) => {
								if (drag.current?.pointerId !== event.pointerId) return;

								drag.current = null;
								if (event.currentTarget.hasPointerCapture(event.pointerId))
									event.currentTarget.releasePointerCapture(event.pointerId);
							}}
							onPointerCancel={() => {
								drag.current = null;
							}}
							onLostPointerCapture={() => {
								drag.current = null;
							}}
							onContextMenu={(event) => event.preventDefault()}>
							<line
								x1={0}
								x2={WORKSPACE_WIDTH}
								y1={WORKSPACE_HEIGHT / 2}
								y2={WORKSPACE_HEIGHT / 2}
								stroke="var(--border-subtle)"
							/>
							<line
								x1={WORKSPACE_WIDTH / 2}
								x2={WORKSPACE_WIDTH / 2}
								y1={0}
								y2={WORKSPACE_HEIGHT}
								stroke="var(--border-subtle)"
							/>
							<circle cx={marker.x} cy={marker.y} r={MARKER_RADIUS} fill="var(--accent-fill)" />
						</svg>
					</div>
				</ContextMenu.Trigger>
				<ContextMenu.Content aria-label="Действия рабочей области" restoreFocus={false}>
					<ContextMenu.Item onSelect={() => setMarker(INITIAL_MARKER)}>Вернуть точку в центр</ContextMenu.Item>
				</ContextMenu.Content>
			</ContextMenu>
			<p>
				Поверхность сама подавляет стандартное меню браузера. Выберите capture, чтобы обработать событие перед ней; в bubble её
				preventDefault запрещает открытие. Режим native позволяет сравнить момент открытия с release.
			</p>
		</div>
	);
}
