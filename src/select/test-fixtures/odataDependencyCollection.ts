import {
	createODataCollectionQueryKey,
	createODataCollectionUpdatesQueryKey,
	odataMetadataQueryOptions,
	type ODataCollectionResult
} from "@ryuzaki13/react-foundation-api/odata";
import { type CollectionItem } from "@ryuzaki13/react-foundation-lib/odata-service";
import { QueryClient } from "@tanstack/react-query";

export const DEPENDENCY_CODE_KEYS = ["ZPRODH01", "ZPRODH11", "ZPRODH21", "ZPRODH31"] as const;

export const DEPENDENCY_ODATA = { service: "DEPENDENCY_TEST_SRV", target: "Hierarchy", sortByCode: true };

type DependencyRow = readonly [string, string, string, string];

const DEFAULT_ROWS: readonly DependencyRow[] = [
	["A", "B", "C", "D"],
	["A", "B", "E", "F"],
	["A", "G", "H", "I"],
	["J", "K", "L", "M"]
];

/** Один снимок справочника сохраняет связи всех четырёх уровней в исходных строках. */
export function createDependencyQueryClient(rows: readonly DependencyRow[] = DEFAULT_ROWS): QueryClient {
	const client = new QueryClient({
		defaultOptions: { queries: { enabled: false, retry: false, staleTime: Infinity, gcTime: Infinity } }
	});
	const items: CollectionItem[] = rows.map((row) =>
		Object.fromEntries(
			DEPENDENCY_CODE_KEYS.flatMap((key, index) => [
				[key, row[index]],
				[key + "_Text", row[index]]
			])
		)
	);
	const keyPairs = DEPENDENCY_CODE_KEYS.map((codeKey) => ({ codeKey, textKey: codeKey + "_Text" }));
	const separated = Object.fromEntries(
		DEPENDENCY_CODE_KEYS.map((key) => [key, [...new Map(items.map((item) => [item[key], item])).values()]])
	);
	const now = Date.now();
	const collection: ODataCollectionResult<CollectionItem> = {
		items,
		keyPairs,
		keyPairsMap: Object.fromEntries(keyPairs.map(({ codeKey, textKey }) => [codeKey, textKey])),
		separated,
		chain: DEPENDENCY_CODE_KEYS.map((codeKey) => ({ codeKey, count: separated[codeKey].length })),
		count: items.length,
		cacheUpdatedAt: now
	};

	// Настоящие Query hooks читают готовый снимок; транспорт не участвует в проверке UI-фильтрации.
	client.setQueryData(createODataCollectionQueryKey(DEPENDENCY_ODATA), collection);
	client.setQueryData(
		odataMetadataQueryOptions({ service: DEPENDENCY_ODATA.service }).queryKey,
		{ entities: { Hierarchy: { title: "Иерархия", columns: [] } }, functionImports: {} },
		{ updatedAt: now - 100 }
	);
	client.setQueryData(createODataCollectionUpdatesQueryKey(), {
		items: [],
		byEntityName: {},
		fetchedAt: now,
		coverageStartedAt: now - 1000
	});

	return client;
}
