import { type AriaAttributes, type PropsWithChildren } from "react";

type AlertProps = PropsWithChildren &
	AriaAttributes & {
		/** Идентификатор параграфа с ролью alert. */
		readonly id?: string;
	};

export function Alert(props: AlertProps) {
	return <p role="alert" className="statusError fontBold" {...props} />;
}
