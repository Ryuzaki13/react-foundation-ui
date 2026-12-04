import { type AriaAttributes, type AriaRole, type PropsWithChildren } from "react";

import { Message } from "./Message";

type NoticeProps = PropsWithChildren<
	Readonly<{
		/** Идентификатор самого сообщения внутри его визуального контейнера. */
		id?: string;
		isError?: boolean;
		className?: string;
		role?: AriaRole;
	}>
> &
	AriaAttributes;

export function Notice({ id, className, isError, role, children, ...ariaAttributes }: NoticeProps) {
	return (
		<Message {...ariaAttributes} id={id} className={className} color={isError ? "error" : "secondary"} role={role}>
			{children}
		</Message>
	);
}
