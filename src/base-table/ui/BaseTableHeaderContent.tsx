import { type FoundationTableHeader } from "@ryuzaki13/react-foundation-lib/table";
import { flexRender } from "@tanstack/react-table";

import { ContextMenu } from "../../context-menu";
import { type BaseTableProps } from "../model/baseTableTypes";

import styles from "./BaseTable.module.scss";

type BaseTableHeaderContentProps<TData extends object> = {
	readonly header: FoundationTableHeader<TData>;
	readonly renderHeaderContextMenu?: BaseTableProps<TData>["renderHeaderContextMenu"];
};

/** Сохраняет произвольный consumer-контент и необязательное меню отдельно от управления переносом колонки. */
export function BaseTableHeaderContent<TData extends object>({ header, renderHeaderContextMenu }: BaseTableHeaderContentProps<TData>) {
	if (header.isPlaceholder) return null;

	const menu = renderHeaderContextMenu?.(header);
	const content = (
		<div className={styles.headerLabel} tabIndex={menu ? 0 : undefined}>
			{flexRender(header.column.columnDef.header, header.getContext())}
		</div>
	);

	if (!menu) return content;

	return (
		<ContextMenu>
			<ContextMenu.Trigger>{content}</ContextMenu.Trigger>
			<ContextMenu.Content>{menu}</ContextMenu.Content>
		</ContextMenu>
	);
}
