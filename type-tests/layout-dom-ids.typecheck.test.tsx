import { Modal, ModalContent, ModalFooter, ModalToolbar } from "../src/modal";
import { RadioGroup } from "../src/radio-group";
import { Table } from "../src/table";
import { TabsBox, TabsLayout } from "../src/tabs";
import { TabsModal } from "../src/tabs-modal";
import { TreeTable } from "../src/tree-table";

/** Идентификаторы DOM остаются отдельными от ключей вкладок, строк и значений полей. */
export const layoutDomIdContracts = (
	<>
		<Modal id="window" onClose={() => undefined}>
			<ModalToolbar id="window-toolbar">Команды</ModalToolbar>
			<ModalContent id="window-content">Содержимое</ModalContent>
			<ModalFooter id="window-footer">Действия</ModalFooter>
		</Modal>
		<TabsBox id="tabs-box" items={[]} />
		<TabsLayout id="tabs-layout">
			<TabsLayout.Tab id="details" title="Детали">
				<TabsLayout.Toolbar id="details-toolbar">Команды</TabsLayout.Toolbar>
				<TabsLayout.Content id="details-content">Содержимое</TabsLayout.Content>
				<TabsLayout.Footer id="details-footer">Действия</TabsLayout.Footer>
			</TabsLayout.Tab>
		</TabsLayout>
		<TabsModal id="tabs-window" title="Записи" onClose={() => undefined}>
			<TabsModal.Tab id="details" title="Детали">
				<TabsModal.Content>Содержимое</TabsModal.Content>
			</TabsModal.Tab>
		</TabsModal>
		<Table id="table" data={[{ key: "row" }]} columns={[{ accessorKey: "key" }]} />
		<TreeTable
			id="tree-table"
			data={[{ key: "root" }]}
			columns={[{ accessorKey: "key" }]}
			hierarchy={{ getRowId: (row) => row.key, getParentRowId: () => null }}
		/>
		<RadioGroup id="radio-group" value="first">
			<RadioGroup.Option id="first-option" value="first" label="Первый" />
		</RadioGroup>
	</>
);
