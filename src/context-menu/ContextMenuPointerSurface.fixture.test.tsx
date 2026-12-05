import { type ComponentProps, useLayoutEffect, useRef } from "react";

import { ContextMenu } from "./components/ContextMenu";

type ContextMenuPointerSurfaceProps = {
	readonly pointerOpenTiming?: ComponentProps<typeof ContextMenu.Trigger>["pointerOpenTiming"];
	readonly contextMenuEventPhase?: ComponentProps<typeof ContextMenu.Trigger>["contextMenuEventPhase"];
	readonly resolveTrigger?: ComponentProps<typeof ContextMenu.Trigger>["resolveTrigger"];
	readonly onContextMenu?: ComponentProps<"div">["onContextMenu"];
	readonly onContextMenuCapture?: ComponentProps<"div">["onContextMenuCapture"];
	readonly onOpenChange: (open: boolean) => void;
	readonly onSurface: (surface: HTMLDivElement | null) => void;
	readonly sdk?: boolean;
	readonly onSdkEvent?: (event: Event) => void;
};

/** Настоящее меню с нативными подписками внешнего SDK: PointerEvent остаётся за потребителем поверхности. */
export function ContextMenuPointerSurface({
	pointerOpenTiming,
	contextMenuEventPhase,
	resolveTrigger,
	onContextMenu,
	onContextMenuCapture,
	onOpenChange,
	onSurface,
	sdk = false,
	onSdkEvent
}: ContextMenuPointerSurfaceProps) {
	const surface = useRef<HTMLDivElement | null>(null);

	useLayoutEffect(() => {
		const element = surface.current;
		if (!element || !sdk) return;

		const onEvent = (event: Event) => {
			onSdkEvent?.(event);
			if (event.type === "contextmenu") event.preventDefault();
		};
		const eventTypes = ["contextmenu", "pointerdown", "pointermove", "pointerup"];
		for (const type of eventTypes) element.addEventListener(type, onEvent);

		return () => {
			for (const type of eventTypes) element.removeEventListener(type, onEvent);
		};
	}, [sdk, onSdkEvent]);

	return (
		<ContextMenu onOpenChange={onOpenChange}>
			<ContextMenu.Trigger
				pointerOpenTiming={pointerOpenTiming}
				contextMenuEventPhase={contextMenuEventPhase}
				resolveTrigger={resolveTrigger}>
				<div
					ref={(element) => {
						surface.current = element;
						onSurface(element);
					}}
					tabIndex={0}
					onContextMenu={onContextMenu}
					onContextMenuCapture={onContextMenuCapture}>
					<button type="button" data-context-menu-target="document">
						Документ
					</button>
				</div>
			</ContextMenu.Trigger>
			<ContextMenu.Content>
				<ContextMenu.Item>Редактировать</ContextMenu.Item>
			</ContextMenu.Content>
		</ContextMenu>
	);
}
