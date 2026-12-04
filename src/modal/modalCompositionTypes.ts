import { type ReactNode } from "react";

/** Общий опубликованный контракт слотов составной модалки. */
export interface ModalCompositionProps {
	/** DOM-id существующей области секции. */
	id?: string;
	children: ReactNode;
	className?: string;
}
