import { type AriaAttributes, type PropsWithChildren, type ReactNode } from "react";

import { FlexContainer } from "../flex";

type AlertWithActionsProps = PropsWithChildren &
	AriaAttributes &
	Readonly<{
		/** Идентификатор параграфа с ролью alert, общего для сообщения и его действий. */
		id?: string;
		message: ReactNode;
	}>;

export function AlertWithActions({ id, message, children, ...ariaAttributes }: AlertWithActionsProps) {
	return (
		<FlexContainer id={id} as="p" role="alert" align="center" justify="center" gap="sm" wrap {...ariaAttributes}>
			<span className="statusError fontBold textCenter">{message}</span>
			{children}
		</FlexContainer>
	);
}
