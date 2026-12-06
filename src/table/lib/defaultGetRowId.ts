/** Сохраняет позиционный идентификатор для таблиц, которым потребитель не передал собственный getRowId. */
export function defaultGetRowId<TData>(_row: TData, index: number): string {
	return String(index);
}
