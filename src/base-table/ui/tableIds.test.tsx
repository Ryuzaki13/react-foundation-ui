import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SimpleTable } from "../../simple-table";
import { Table } from "../../table";
import { TreeTable } from "../../tree-table";

const columns = [{ accessorKey: "name", header: "Название" }];
const rows = [{ id: "row-1", parentId: null, name: "Запись" }];

/** DOM-id таблицы не должен попадать на её layout или подменять идентификаторы данных. */
describe("DOM-id табличных компонентов", () => {
	it.each([
		{ name: "Table", element: <Table id="records" data={rows} columns={columns} getRowId={(row) => row.id} /> },
		{
			name: "TreeTable",
			element: (
				<TreeTable
					id="records"
					data={rows}
					columns={columns}
					hierarchy={{ getRowId: (row) => row.id, getParentRowId: (row) => row.parentId }}
				/>
			)
		},
		{ name: "SimpleTable", element: <SimpleTable id="records" data={rows} columns={columns} /> }
	])("$name адресует нативный table, сохраняя строки", ({ element }) => {
		const view = render(element);
		const table = view.getByRole("table");

		expect(document.getElementById("records")).toBe(table);
		expect(document.querySelectorAll("#records")).toHaveLength(1);
		expect(table.contains(view.getByText("Запись"))).toBe(true);
	});
});
