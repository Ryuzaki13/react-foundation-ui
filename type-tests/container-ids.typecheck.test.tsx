import { Badge, BadgeList } from "../src/badge";
import { Detail } from "../src/detail";
import { Disclosure, DisclosureGroup } from "../src/disclosure";
import { ExpandableActionPanel, LabeledExpandableActionPanel } from "../src/expandable-action-panel";
import { GridList } from "../src/grid-list";
import { ImagePlaceholder } from "../src/image";
import { List } from "../src/list";
import { OneStepScroller } from "../src/misc";
import { Toolbar, ToolbarStart } from "../src/toolbar";

/** Примеры компилируются через публичные модули и не требуют расширения нативных атрибутов потребителем. */
void [
	<Toolbar id="toolbar">
		<ToolbarStart>Действия</ToolbarStart>
	</Toolbar>,
	<DisclosureGroup id="disclosures">
		<Disclosure id="disclosure" label="Раздел">
			Содержимое
		</Disclosure>
	</DisclosureGroup>,
	<Detail id="details">
		<Detail.Item id="detail-entry" label="Параметр" value="Значение" />
	</Detail>,
	<BadgeList id="badges">{[<Badge key="one">Метка</Badge>]}</BadgeList>,
	<ImagePlaceholder id="image-placeholder" />,
	<GridList id="grid-list">
		<GridList.Toolbar id="grid-toolbar">Действия</GridList.Toolbar>
		<GridList.Footer id="grid-footer">Итоги</GridList.Footer>
	</GridList>,
	<List id="list">Содержимое</List>,
	<List.Content id="list-content" items={["entry"]} getKey={(item) => item} render={(item) => item} />,
	<List.VirtualizedContent id="virtual-list-content" items={["entry"]} getKey={(item) => item} render={(item) => item} />,
	<GridList.Content id="grid-content" items={["entry"]} getKey={(item) => item} render={(item) => item} minItemWidth="12em" />,
	<OneStepScroller id="step-scroller">Содержимое</OneStepScroller>,
	<ExpandableActionPanel id="action-panel">Действия</ExpandableActionPanel>,
	<LabeledExpandableActionPanel id="labeled-panel" label="Название">
		Действия
	</LabeledExpandableActionPanel>
];
