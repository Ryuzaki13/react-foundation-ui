import { type ReactNode, useContext } from "react";

import { cn } from "@ryuzaki13/react-foundation-lib/utils";

import styles from "./Detail.module.scss";
import { DETAIL_SEMANTIC_DESCRIPTION, DETAIL_SEMANTIC_LIST, DETAIL_VERTICAL_CENTER, DetailContext } from "./DetailContext";

export interface DetailItemProps {
	/** HTML id корневого элемента записи, независимо от семантики списка. */
	id?: string;
	label: ReactNode;
	value: ReactNode;
	withColon?: boolean;
	required?: boolean;
}

export function DetailItem({ id, label, value, withColon, required }: DetailItemProps) {
	const {
		semantic,
		inline,
		noWrap,
		center,
		vertical = DETAIL_VERTICAL_CENTER,
		withColon: withColonParent = true
	} = useContext(DetailContext);
	const detailClass = cn(styles.detail, center && styles.textCenter, inline && styles.inline, noWrap && styles.noWrap, styles[vertical]);

	const labelContent = (
		<>
			{label}
			{required ? (
				<>
					<span className="statusError" aria-hidden="true">
						*
					</span>
					<span className="visuallyHidden"> (Обязательное поле)</span>
				</>
			) : null}
			{(typeof withColon === "boolean" ? withColon : withColonParent) && ":"}
		</>
	);

	switch (semantic) {
		case DETAIL_SEMANTIC_DESCRIPTION:
			return (
				<div id={id} className={detailClass}>
					<dt className={styles.dt}>{labelContent}</dt>
					<dd className={styles.dd}>{value}</dd>
				</div>
			);

		case DETAIL_SEMANTIC_LIST:
			return (
				<li id={id} className={detailClass}>
					<div className={styles.dt}>{labelContent}</div>
					<div className={styles.dd}>{value}</div>
				</li>
			);

		default:
			return (
				<div id={id} className={detailClass}>
					<div className={styles.dt}>{labelContent}</div>
					<div className={styles.dd}>{value}</div>
				</div>
			);
	}
}
