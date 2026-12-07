import { useEffect, useEffectEvent, useRef } from "react";

import { useModalViewportFrame } from "../../modal/model/useModalViewportFrame";
import { useModalManager } from "../../modal/useModalManager";

type UsePopoverModalOptions = {
	readonly active: boolean;
	readonly contentId: string;
	readonly restoreFocusTarget: () => HTMLElement | null;
};

/**
 * Якорная панель участвует в том же стеке блокировки, что и остальные окна.
 * Возврат фокуса отложен до снятия inert менеджером, в том числе при unmount.
 */
export function usePopoverModal({ active, contentId, restoreFocusTarget }: UsePopoverModalOptions): boolean {
	const { modals, openModal, closeModal, isTopModal } = useModalManager();
	const wasOpenRef = useRef(false);
	const restoreTargetRef = useRef<HTMLElement | null>(null);
	const restoreFrameRef = useRef(0);

	const readRestoreTarget = useEffectEvent(
		() => restoreFocusTarget() ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
	);
	const canRestoreFocus = useEffectEvent(() => modals.length === 0 || isTopModal(contentId));

	useModalViewportFrame(active);

	useEffect(() => {
		if (!active) {
			wasOpenRef.current = false;
			return;
		}

		window.cancelAnimationFrame(restoreFrameRef.current);
		if (!wasOpenRef.current) {
			restoreTargetRef.current = readRestoreTarget();
		}
		wasOpenRef.current = true;
		openModal(contentId);

		return () => {
			// Закрытие нижней панели не должно уводить фокус из остающегося верхнего окна.
			const shouldRestoreFocus = canRestoreFocus();
			closeModal(contentId);
			if (!shouldRestoreFocus) {
				restoreTargetRef.current = null;
				return;
			}

			restoreFrameRef.current = window.requestAnimationFrame(() => {
				const target = restoreTargetRef.current;
				if (target?.isConnected) target.focus({ preventScroll: true });
				restoreTargetRef.current = null;
			});
		};
	}, [active, contentId, openModal, closeModal]);

	return active && (modals.length === 0 || isTopModal(contentId));
}
