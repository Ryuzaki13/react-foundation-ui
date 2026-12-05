export const CONTEXT_MENU_POINTER_NATIVE = "native";
export const CONTEXT_MENU_POINTER_RELEASE = "release";
export const CONTEXT_MENU_PHASE_BUBBLE = "bubble";
export const CONTEXT_MENU_PHASE_CAPTURE = "capture";

export type ContextMenuPointerOpenTiming = typeof CONTEXT_MENU_POINTER_NATIVE | typeof CONTEXT_MENU_POINTER_RELEASE;
export type ContextMenuEventPhase = typeof CONTEXT_MENU_PHASE_BUBBLE | typeof CONTEXT_MENU_PHASE_CAPTURE;
