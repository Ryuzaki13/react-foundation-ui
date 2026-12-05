import { createRef } from "react";

import { ContextMenu, type ContextMenuTriggerProps } from "../src/context-menu";

const triggerRef = createRef<HTMLDivElement>();
const legacyProps: ContextMenuTriggerProps = { children: <div ref={triggerRef} /> };

// Опубликованный изменяемый контракт сохраняется при добавлении необязательных настроек.
legacyProps.children = <div />;
legacyProps.resolveTrigger = (target) => (target instanceof HTMLElement ? target : null);
legacyProps.pointerOpenTiming = "release";
legacyProps.contextMenuEventPhase = "capture";

const legacyTrigger = <ContextMenu.Trigger {...legacyProps} />;
const nativeTrigger = (
	<ContextMenu.Trigger pointerOpenTiming="native" contextMenuEventPhase="bubble">
		<div />
	</ContextMenu.Trigger>
);
const canvasTrigger = (
	<ContextMenu.Trigger pointerOpenTiming="release" contextMenuEventPhase="capture">
		<div ref={triggerRef} onContextMenuCapture={(event) => event.preventDefault()} />
	</ContextMenu.Trigger>
);

void legacyTrigger;
void nativeTrigger;
void canvasTrigger;
