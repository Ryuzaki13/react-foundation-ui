import { type AriaAttributes, type AriaRole } from "react";

import { Message } from "./Message";

type NoDataProps = Readonly<{
	/** Идентификатор параграфа с сообщением об отсутствии данных. */
	id?: string;
	className?: string;
	text?: string;
	minHeight?: string | number;
	role?: AriaRole;
}> &
	AriaAttributes;

export function NoData({ id, className, text, role, minHeight = "5em", ...ariaAttributes }: NoDataProps) {
	return (
		<Message {...ariaAttributes} id={id} className={className} color="muted" minHeight={minHeight} role={role}>
			{text || "Нет данных"}
		</Message>
	);
}
