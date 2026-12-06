import { useMemo, useState, type ComponentType } from "react";

import { odataMetadataQueryOptions, useODataTableColumns } from "@ryuzaki13/react-foundation-api/odata";
import { EntityMetadata, ServiceMetadata, type EntityColumnProperty } from "@ryuzaki13/react-foundation-lib/odata-service";
import { createQueryClient } from "@ryuzaki13/react-foundation-lib/query-client";
import { createTableColumnsFromODataMetadata, type TableColumnDef } from "@ryuzaki13/react-foundation-lib/table";
import { QueryClientProvider } from "@tanstack/react-query";

import { createControlledStoryRender, type StoryArgsUpdater } from "../../development/storybook/createControlledStoryRender";
import { TreeTable, type TreeTableProps } from "../TreeTable";

import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";

interface FinancialRow {
	id: string;
	parentId: string | null;
	label: string;
	jan: string;
	feb: string;
	mar: string;
	apr: string;
	isLocked?: boolean;
}

/**
 * Данные для stories с formatting-runtime в древовидной таблице.
 */
interface FinancialFormattingRow {
	id: string;
	parentId: string | null;
	label: string;
	purchasePrice: number;
	salePrice: number;
	healthScore: number;
	pendingAmount: number;
	createdAt: string;
	totalAmount: number;
}

interface DivisionTreeRow {
	id: string;
	parentId: string | null;
	label: string;
	division: string;
}

const demoRows: FinancialRow[] = [
	{ id: "revenue", parentId: null, label: "Выручка", jan: "1 240", feb: "1 320", mar: "1 410", apr: "1 505" },
	{ id: "revenue_clients", parentId: "revenue", label: "Клиентский сегмент", jan: "920", feb: "960", mar: "1 020", apr: "1 080" },
	{ id: "revenue_exports", parentId: "revenue", label: "Экспорт", jan: "320", feb: "360", mar: "390", apr: "425" },
	{ id: "margin", parentId: null, label: "Маржинальность", jan: "18%", feb: "19%", mar: "21%", apr: "20%" },
	{ id: "margin_sales", parentId: "margin", label: "Продажи", jan: "12%", feb: "13%", mar: "14%", apr: "14%" },
	{ id: "margin_logistics", parentId: "margin", label: "Логистика", jan: "6%", feb: "6%", mar: "7%", apr: "6%" },
	{
		id: "margin_logistics_local",
		parentId: "margin_logistics",
		label: "Локальная логистика",
		jan: "4%",
		feb: "4%",
		mar: "5%",
		apr: "4%"
	},
	{
		id: "margin_logistics_export",
		parentId: "margin_logistics",
		label: "Экспортная логистика",
		jan: "2%",
		feb: "2%",
		mar: "2%",
		apr: "2%",
		isLocked: true
	},
	{ id: "orphan_costs", parentId: "missing_parent", label: "Прочие расходы без родителя", jan: "30", feb: "28", mar: "31", apr: "35" }
];

const demoColumns: TableColumnDef<FinancialRow>[] = [
	{
		id: "label",
		accessorKey: "label",
		header: "Показатель",
		meta: {
			width: 18,
			align: "left"
		}
	},
	{
		id: "jan",
		accessorKey: "jan",
		header: "янв",
		meta: {
			width: 8,
			align: "right"
		}
	},
	{
		id: "feb",
		accessorKey: "feb",
		header: "фев",
		meta: {
			width: 8,
			align: "right"
		}
	},
	{
		id: "mar",
		accessorKey: "mar",
		header: "мар",
		meta: {
			width: 8,
			align: "right"
		}
	},
	{
		id: "apr",
		accessorKey: "apr",
		header: "апр",
		meta: {
			width: 8,
			align: "right"
		}
	}
];

const hierarchy: TreeTableProps<FinancialRow>["hierarchy"] = {
	getRowId: (row) => row.id,
	getParentRowId: (row) => row.parentId
};

/**
 * Иерархия для formatting stories `TreeTable`.
 */
const formattingHierarchy: TreeTableProps<FinancialFormattingRow>["hierarchy"] = {
	getRowId: (row) => row.id,
	getParentRowId: (row) => row.parentId
};

const divisionTreeHierarchy: TreeTableProps<DivisionTreeRow>["hierarchy"] = {
	getRowId: (row) => row.id,
	getParentRowId: (row) => row.parentId
};

/**
 * Локальные строки для демонстрации formatting/runtime в дереве.
 */
const formattingRows: FinancialFormattingRow[] = [
	{
		id: "revenue",
		parentId: null,
		label: "Выручка",
		purchasePrice: 80,
		salePrice: 125,
		healthScore: 40,
		pendingAmount: 0,
		createdAt: "2026-03-18T09:15:00.000Z",
		totalAmount: 1820
	},
	{
		id: "revenue_domestic",
		parentId: "revenue",
		label: "Внутренний рынок",
		purchasePrice: 82,
		salePrice: 129,
		healthScore: 120,
		pendingAmount: 250,
		createdAt: "2026-03-18T10:00:00.000Z",
		totalAmount: 980
	},
	{
		id: "revenue_export",
		parentId: "revenue",
		label: "Экспорт",
		purchasePrice: 75,
		salePrice: 118,
		healthScore: 95,
		pendingAmount: 0,
		createdAt: "2026-03-19T08:25:00.000Z",
		totalAmount: 840
	},
	{
		id: "margin",
		parentId: null,
		label: "Маржинальность",
		purchasePrice: 60,
		salePrice: 90,
		healthScore: 70,
		pendingAmount: 0,
		createdAt: "2026-03-20T07:05:00.000Z",
		totalAmount: 640
	}
];

const divisionTreeRows: DivisionTreeRow[] = [
	{ id: "div-root-1", parentId: null, label: "Корень 1", division: "ДВД" },
	{ id: "div-root-2", parentId: null, label: "Корень 2", division: "ДВД" },
	{ id: "div-root-3", parentId: null, label: "Корень 3", division: "УД" },
	{ id: "div-child-1", parentId: "div-root-3", label: "Дочерний узел", division: "УД" }
];

const divisionTreeColumns: TableColumnDef<DivisionTreeRow>[] = [
	{
		id: "label",
		accessorKey: "label",
		header: "Показатель",
		meta: {
			width: 14
		}
	},
	{
		id: "division",
		accessorKey: "division",
		header: "Дивизион",
		meta: {
			width: 10,
			mergeDuplicates: true
		}
	}
];

/**
 * Строит pipeline-демо для `TreeTable` без unsupported шагов.
 */
function createFormattingPipeline(): NonNullable<
	NonNullable<TableColumnDef<FinancialFormattingRow>["meta"]>["formatting"]
>["formattersPipeline"] {
	return {
		version: 1,
		plan: {
			steps: [
				{
					id: "state",
					type: "resolveValueState",
					config: {
						resolver: {
							kind: "threshold",
							thresholds: [100],
							states: ["success", "warning"],
							invalidState: "none"
						},
						icon: {
							enabled: true,
							showValue: true,
							position: "right"
						}
					}
				},
				{
					id: "typed",
					type: "typedValueFormat"
				}
			]
		}
	};
}

/**
 * Колонки для formula-based сценария в `TreeTable`.
 */
const formulaColumns: TableColumnDef<FinancialFormattingRow>[] = [
	{
		id: "label",
		accessorKey: "label",
		header: "Показатель",
		meta: {
			width: 16
		}
	},
	{
		id: "purchasePrice",
		accessorKey: "purchasePrice",
		header: "Закупка",
		meta: {
			width: 8,
			align: "right",
			formatting: {
				role: "measure",
				type: "decimal"
			}
		}
	},
	{
		id: "salePrice",
		accessorKey: "salePrice",
		header: "Продажа",
		meta: {
			width: 8,
			align: "right",
			formatting: {
				role: "measure",
				type: "decimal"
			}
		}
	},
	{
		id: "markup",
		accessorFn: () => undefined,
		header: "Наценка",
		meta: {
			width: 8,
			align: "right",
			formatting: {
				role: "measure",
				type: "decimal",
				formulaId: "markup",
				formulaDependencies: ["purchasePrice", "salePrice"],
				purelyDerived: true
			}
		}
	}
];

/**
 * Колонки для демонстрации formatting прямо в tree-колонке.
 */
const treeFormattedColumns: TableColumnDef<FinancialFormattingRow>[] = [
	{
		id: "totalAmount",
		accessorKey: "totalAmount",
		header: "Сумма в дереве",
		meta: {
			width: 12,
			align: "right",
			formatting: {
				role: "measure",
				type: "decimal",
				formattersPipeline: createFormattingPipeline()
			}
		}
	},
	{
		id: "label",
		accessorKey: "label",
		header: "Показатель",
		meta: {
			width: 14
		}
	}
];

/**
 * Колонки для сценария со скрытием нулей.
 */
const hiddenZeroColumns: TableColumnDef<FinancialFormattingRow>[] = [
	{
		id: "label",
		accessorKey: "label",
		header: "Показатель",
		meta: {
			width: 16
		}
	},
	{
		id: "pendingAmount",
		accessorKey: "pendingAmount",
		header: "Резерв",
		meta: {
			width: 8,
			align: "right",
			formatting: {
				role: "measure",
				type: "decimal",
				emptyWhenZero: true
			}
		}
	}
];

/**
 * Статические metadata для OData adapter story без сетевых зависимостей.
 */
const adapterMetadataColumns: EntityColumnProperty[] = [
	{
		id: "label",
		type: "string",
		originalType: "Edm.String",
		label: "Показатель",
		semanticType: "none",
		sortable: true,
		filterable: true,
		role: "dimension"
	},
	{
		id: "createdAt",
		type: "datetime",
		originalType: "Edm.DateTime",
		label: "Дата создания",
		semanticType: "none",
		sortable: true,
		filterable: true,
		role: "dimension"
	},
	{
		id: "totalAmount",
		type: "decimal",
		originalType: "Edm.Decimal",
		label: "Сумма",
		semanticType: "none",
		sortable: true,
		filterable: true,
		role: "measure"
	}
];

/**
 * Готовые колонки для storybook-демо в build-режиме OData adapter.
 */
const adapterColumns = createTableColumnsFromODataMetadata<FinancialFormattingRow>(adapterMetadataColumns);

const HOOK_ODATA_SERVICE = "ZDEMO_FINANCE_SRV";
const HOOK_ODATA_ENTITY = "FinanceSet";

/**
 * metadata для story-примеров `useODataTableColumns(...)` в TreeTable.
 */
const hookMetadata: EntityMetadata = {
	title: "Финансовая иерархия",
	columns: adapterMetadataColumns
};

/**
 * Подкладывает статическое metadata в react-query cache, чтобы TreeTable stories использовали реальный hook без fetch.
 */
const withMockedHookODataMetadata: Decorator = (storyRenderer, context) => {
	const queryClient = useMemo(() => {
		const client = createQueryClient({});
		const service = context.parameters.odataService as string | undefined;
		const entity = context.parameters.odataEntity as string | undefined;
		const metadata = context.parameters.odataMetadata as EntityMetadata | undefined;

		if (service && entity && metadata) {
			client.setQueryData<ServiceMetadata>(odataMetadataQueryOptions({ service }).queryKey, {
				entities: {
					[entity]: metadata
				},
				functionImports: {}
			});
		}

		return client;
	}, [context.parameters.odataEntity, context.parameters.odataMetadata, context.parameters.odataService]);

	return <QueryClientProvider client={queryClient}>{storyRenderer()}</QueryClientProvider>;
};

function TreeTableStoryCanvas<TData extends object>({
	args,
	updateArgs
}: {
	args: TreeTableProps<TData>;
	updateArgs: StoryArgsUpdater<TreeTableProps<TData>>;
}) {
	return (
		<TreeTable
			{...args}
			onColumnVisibilityChange={(state) => {
				args.onColumnVisibilityChange?.(state);
				updateArgs({ columnVisibility: state });
			}}
			onColumnOrderChange={(state) => {
				args.onColumnOrderChange?.(state);
				updateArgs({ columnOrder: state });
			}}
			onColumnSizingChange={(state) => {
				args.onColumnSizingChange?.(state);
				updateArgs({ columnSizing: state });
			}}
			onColumnPinningChange={(state) => {
				args.onColumnPinningChange?.(state);
				updateArgs({ columnPinning: state });
			}}
		/>
	);
}

/**
 * Демонстрирует режим `build`, когда hook сам создаёт колонки для дерева по metadata.
 */
function HookBuildTreeTableStory({
	args,
	updateArgs
}: {
	args: TreeTableProps<FinancialFormattingRow>;
	updateArgs: StoryArgsUpdater<TreeTableProps<FinancialFormattingRow>>;
}) {
	const { columns, metadata, isLoading } = useODataTableColumns<FinancialFormattingRow>({
		service: HOOK_ODATA_SERVICE,
		target: HOOK_ODATA_ENTITY,
		mode: "build"
	});

	return (
		<div style={{ display: "grid", gap: "0.75em" }}>
			<div>
				Режим build: hook собрал {columns.length} колонки из metadata
				{metadata ? ` для сущности «${metadata.title}».` : "."}
			</div>
			<TreeTableStoryCanvas args={{ ...args, columns, isLoading: args.isLoading ?? isLoading }} updateArgs={updateArgs} />
		</div>
	);
}

/**
 * Демонстрирует режим `enrich`, когда hook сохраняет ручные колонки дерева и дозаполняет их metadata-контекстом.
 */
function HookEnrichTreeTableStory({
	args,
	updateArgs
}: {
	args: TreeTableProps<FinancialFormattingRow>;
	updateArgs: StoryArgsUpdater<TreeTableProps<FinancialFormattingRow>>;
}) {
	const { columns, metadata, isLoading } = useODataTableColumns<FinancialFormattingRow>({
		service: HOOK_ODATA_SERVICE,
		target: HOOK_ODATA_ENTITY,
		mode: "enrich",
		columns: [
			{
				id: "label",
				accessorKey: "label",
				header: "Статья",
				meta: {
					width: 16
				}
			},
			{
				id: "createdAt",
				accessorKey: "createdAt",
				header: "Создано",
				meta: {
					width: 12
				}
			},
			{
				id: "totalAmount",
				accessorKey: "totalAmount",
				header: "Итог",
				meta: {
					width: 10,
					align: "right"
				}
			}
		]
	});

	return (
		<div style={{ display: "grid", gap: "0.75em" }}>
			<div>
				Режим enrich: hook сохранил ручные tree-колонки и дополнил их formatting-контекстом
				{metadata ? ` из metadata «${metadata.title}».` : "."}
			</div>
			<TreeTableStoryCanvas args={{ ...args, columns, isLoading: args.isLoading ?? isLoading }} updateArgs={updateArgs} />
		</div>
	);
}

const meta = {
	title: "UI/TreeTable",
	component: TreeTable as unknown as ComponentType<TreeTableProps<FinancialRow>>,
	args: {
		title: "Финансовые показатели",
		data: demoRows,
		columns: demoColumns,
		hierarchy,
		selectionMode: "single",
		expandFirstLevel: true,
		indentSize: 1
	},
	parameters: {
		atomicCanvas: true,
		layout: "padded"
	},
	argTypes: {
		title: {
			description: "Заголовок таблицы.",
			control: "text"
		},
		isLoading: {
			description: "Показывает состояние первичной загрузки.",
			control: "boolean"
		},
		isFetching: {
			description: "Показывает фоновое обновление без очистки дерева.",
			control: "boolean"
		},
		data: {
			description: "Плоский источник данных OData.",
			control: false
		},
		columns: {
			description: "Колонки TreeTable.",
			control: false
		},
		hierarchy: {
			description: "Функции получения id строки и id родителя.",
			control: false
		},
		selectionMode: {
			description: "Режим выбора строк.",
			control: "inline-radio",
			options: ["none", "single", "multi"]
		},
		expandFirstLevel: {
			description: "Автоматически раскрывает корневой уровень при первой инициализации.",
			control: "boolean"
		},
		defaultExpandedRowIds: {
			description: "Дополнительные строки, которые должны быть раскрыты при первой инициализации.",
			control: false
		},
		treeColumnId: {
			description: "Колонка, в которой рисуется дерево.",
			control: "text"
		},
		indentSize: {
			description: "Отступ на уровень вложенности; число трактуется как em.",
			control: "number"
		},
		columnVisibility: {
			description: "Controlled-состояние видимости колонок.",
			control: false
		},
		defaultColumnVisibility: {
			description: "Стартовое uncontrolled-состояние видимости колонок.",
			control: false
		},
		columnOrder: {
			description: "Controlled-порядок идентификаторов колонок.",
			control: false
		},
		defaultColumnOrder: {
			description: "Стартовый uncontrolled-порядок колонок.",
			control: false
		},
		columnSizingUnit: {
			description: "Единица sizing-state и resize minimum; em масштабируется со шрифтом таблицы.",
			control: "inline-radio",
			options: ["px", "em"]
		},
		tableWidth: {
			description: "Общая ширина: auto или сумма определённых размеров колонок.",
			control: "inline-radio",
			options: ["auto", "columns"]
		},
		columnSizing: {
			description: "Controlled-ширины в columnSizingUnit (px по умолчанию).",
			control: false
		},
		defaultColumnSizing: {
			description: "Стартовые uncontrolled-ширины колонок.",
			control: false
		},
		columnPinning: {
			description: "Controlled-состояние закрепления колонок слева.",
			control: false
		},
		defaultColumnPinning: {
			description: "Стартовое uncontrolled-состояние закрепления колонок слева.",
			control: false
		},
		enableColumnResizing: {
			description: "Включает изменение ширины колонок через header-handle.",
			control: "boolean"
		},
		enableColumnReordering: {
			description: "Включает перетаскивание заголовков для изменения порядка колонок.",
			control: "boolean"
		},
		columnResizeMinWidth: {
			description: "Минимальная ширина в columnSizingUnit: 60px или 4em по умолчанию.",
			control: "number"
		},
		onColumnVisibilityChange: {
			description: "Вызывается после изменения видимости колонок.",
			control: false
		},
		onColumnOrderChange: {
			description: "Вызывается после изменения порядка колонок.",
			control: false
		},
		onColumnSizingChange: {
			description: "Вызывается после изменения ширины колонок.",
			control: false
		},
		onColumnPinningChange: {
			description: "Вызывается после изменения закрепления колонок слева.",
			control: false
		},
		getRowCanSelect: {
			description: "Позволяет запретить выбор отдельных строк.",
			control: false
		},
		getRowClassName: {
			description: "Позволяет назначить CSS-класс конкретной строке.",
			control: false
		},
		onRowClick: {
			description: "Вызывается при активации строки.",
			control: false
		},
		onRowSelectionChange: {
			description: "Вызывается после изменения выбранных строк.",
			control: false
		},
		onExpandedRowIdsChange: {
			description: "Вызывается после изменения раскрытых строк.",
			control: false
		},
		onReachEnd: {
			description: "Вызывается при достижении конца дерева внутри scroll-контейнера.",
			control: false
		},
		renderHeaderContextMenu: {
			description: "Слот контекстного меню заголовка колонки.",
			control: false
		},
		renderCellContent: {
			description: "Слот содержимого ячейки поверх стандартного formatting-runtime.",
			control: false
		}
	}
} satisfies Meta<TreeTableProps<FinancialRow>>;

export default meta;
type FinancialStory = StoryObj<TreeTableProps<FinancialRow>>;
type FormattingStory = StoryObj<TreeTableProps<FinancialFormattingRow>>;
type DivisionStory = StoryObj<TreeTableProps<DivisionTreeRow>>;

const renderFinancialTreeTableStory = createControlledStoryRender<TreeTableProps<FinancialRow>>((args, updateArgs) => (
	<TreeTableStoryCanvas args={args} updateArgs={updateArgs} />
));
const renderFormattingTreeTableStory = createControlledStoryRender<TreeTableProps<FinancialFormattingRow>>((args, updateArgs) => (
	<TreeTableStoryCanvas args={args} updateArgs={updateArgs} />
));
const renderDivisionTreeTableStory = createControlledStoryRender<TreeTableProps<DivisionTreeRow>>((args, updateArgs) => (
	<TreeTableStoryCanvas args={args} updateArgs={updateArgs} />
));

/**
 * Базовый сценарий дерева с раскрытием первого уровня.
 */
export const Basic: FinancialStory = {
	render: renderFinancialTreeTableStory
};

function SelectionTreeTableCanvas({
	args,
	updateArgs,
	intro
}: {
	args: TreeTableProps<FinancialRow>;
	updateArgs: StoryArgsUpdater<TreeTableProps<FinancialRow>>;
	intro?: string;
}) {
	const [selectedLabels, setSelectedLabels] = useState<string[]>([]);

	return (
		<div style={{ display: "grid", gap: "0.75em" }}>
			{intro ? <div>{intro}</div> : null}
			<div>Выбрано: {selectedLabels.length > 0 ? selectedLabels.join(", ") : "ничего"}</div>
			<TreeTableStoryCanvas
				args={{
					...args,
					onRowSelectionChange: (rows) => {
						args.onRowSelectionChange?.(rows);
						setSelectedLabels(rows.map((row) => row.label));
					}
				}}
				updateArgs={updateArgs}
			/>
		</div>
	);
}

/**
 * Множественный выбор с отображением текущего результата.
 */
export const MultiSelect: FinancialStory = {
	args: {
		selectionMode: "multi"
	},
	render: createControlledStoryRender<TreeTableProps<FinancialRow>>((args, updateArgs) => (
		<SelectionTreeTableCanvas args={args} updateArgs={updateArgs} />
	))
};

/**
 * Дерево остаётся свёрнутым до взаимодействия пользователя.
 */
export const CollapsedByDefault: FinancialStory = {
	args: {
		expandFirstLevel: false
	},
	render: renderFinancialTreeTableStory
};

/**
 * Дополнительно раскрывает конкретную ветку при первой инициализации.
 */
export const WithDefaultExpandedBranch: FinancialStory = {
	args: {
		expandFirstLevel: false,
		defaultExpandedRowIds: ["margin", "margin_logistics"]
	},
	render: renderFinancialTreeTableStory
};

/**
 * Часть строк можно показать, но запретить выбирать.
 */
export const WithDisabledRows: FinancialStory = {
	args: {
		selectionMode: "multi",
		getRowCanSelect: (row) => !row.isLocked
	},
	render: createControlledStoryRender<TreeTableProps<FinancialRow>>((args, updateArgs) => (
		<SelectionTreeTableCanvas
			args={args}
			updateArgs={updateArgs}
			intro="Строка «Экспортная логистика» остаётся в дереве, но не участвует в выборе."
		/>
	))
};

/**
 * Сценарий фонового обновления данных без очистки дерева.
 */
export const Fetching: FinancialStory = {
	args: {
		isFetching: true
	},
	render: renderFinancialTreeTableStory
};

/**
 * Пустой источник данных.
 */
export const Empty: FinancialStory = {
	args: {
		data: []
	},
	render: renderFinancialTreeTableStory
};

/**
 * Состояние первичной загрузки.
 */
export const Loading: FinancialStory = {
	args: {
		data: [],
		isLoading: true
	},
	render: renderFinancialTreeTableStory
};

/**
 * Сценарий с formula-based колонкой в древовидной таблице.
 */
export const WithFormulaColumn: FormattingStory = {
	args: {
		title: "Формула в дереве",
		data: formattingRows,
		columns: formulaColumns,
		hierarchy: formattingHierarchy,
		selectionMode: "none",
		expandFirstLevel: true,
		indentSize: 1
	},
	render: renderFormattingTreeTableStory
};

/**
 * Сценарий, где formatting применяется прямо в tree-колонке.
 */
export const WithFormattedTreeColumn: FormattingStory = {
	args: {
		title: "Форматирование tree-колонки",
		data: formattingRows,
		columns: treeFormattedColumns,
		hierarchy: formattingHierarchy,
		treeColumnId: "totalAmount",
		selectionMode: "none",
		expandFirstLevel: true,
		indentSize: 1
	},
	render: renderFormattingTreeTableStory
};

/**
 * Сценарий со скрытием нулевых значений в дереве.
 */
export const WithHiddenZero: FormattingStory = {
	args: {
		title: "Скрытие нулей в дереве",
		data: formattingRows,
		columns: hiddenZeroColumns,
		hierarchy: formattingHierarchy,
		selectionMode: "none",
		expandFirstLevel: true,
		indentSize: 1
	},
	render: renderFormattingTreeTableStory
};

/**
 * Сценарий со слиянием дубликатов на одной глубине в `TreeTable`.
 */
export const WithMergedDuplicates: DivisionStory = {
	args: {
		title: "Слияние дубликатов в дереве",
		data: divisionTreeRows,
		columns: divisionTreeColumns,
		hierarchy: divisionTreeHierarchy,
		selectionMode: "none",
		expandFirstLevel: true,
		indentSize: 1
	},
	render: renderDivisionTreeTableStory
};

/**
 * Сценарий со статическим OData metadata adapter в build-режиме.
 */
export const WithODataMetadataAdapter: FormattingStory = {
	args: {
		title: "OData metadata adapter",
		data: formattingRows,
		columns: adapterColumns,
		hierarchy: formattingHierarchy,
		selectionMode: "none",
		expandFirstLevel: true,
		indentSize: 1
	},
	render: renderFormattingTreeTableStory
};

/**
 * Реальный hook-сценарий `useODataTableColumns(...)` в режиме build для TreeTable.
 */
export const WithUseODataTableColumnsBuildHook: FormattingStory = {
	args: {
		title: "useODataTableColumns: build",
		data: formattingRows,
		columns: [],
		hierarchy: formattingHierarchy,
		selectionMode: "none",
		expandFirstLevel: true,
		indentSize: 1
	},
	decorators: [withMockedHookODataMetadata],
	parameters: {
		odataService: HOOK_ODATA_SERVICE,
		odataEntity: HOOK_ODATA_ENTITY,
		odataMetadata: hookMetadata
	},
	render: createControlledStoryRender<TreeTableProps<FinancialFormattingRow>>((args, updateArgs) => (
		<HookBuildTreeTableStory args={args} updateArgs={updateArgs} />
	))
};

/**
 * Реальный hook-сценарий `useODataTableColumns(...)` в режиме enrich для TreeTable.
 */
export const WithUseODataTableColumnsEnrichHook: FormattingStory = {
	args: {
		title: "useODataTableColumns: enrich",
		data: formattingRows,
		columns: [],
		hierarchy: formattingHierarchy,
		selectionMode: "none",
		expandFirstLevel: true,
		indentSize: 1
	},
	decorators: [withMockedHookODataMetadata],
	parameters: {
		odataService: HOOK_ODATA_SERVICE,
		odataEntity: HOOK_ODATA_ENTITY,
		odataMetadata: hookMetadata
	},
	render: createControlledStoryRender<TreeTableProps<FinancialFormattingRow>>((args, updateArgs) => (
		<HookEnrichTreeTableStory args={args} updateArgs={updateArgs} />
	))
};
