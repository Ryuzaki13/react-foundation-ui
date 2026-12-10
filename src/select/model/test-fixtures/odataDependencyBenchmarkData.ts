import { type ODataCollectionResult } from "@ryuzaki13/react-foundation-api/odata";
import { buildSeparatedArrays, type CollectionPair } from "@ryuzaki13/react-foundation-lib/odata-service";

export const benchmarkCodeKeys = ["ZPRODH01", "ZPRODH11", "ZPRODH21", "ZPRODH31"] as const;

type BenchmarkRow = {
	ZPRODH01: string;
	ZPRODH01_Text: string;
	ZPRODH11: string;
	ZPRODH11_Text: string;
	ZPRODH21: string;
	ZPRODH21_Text: string;
	ZPRODH31: string;
	ZPRODH31_Text: string;
};

/** 35 значений АГ2 принадлежат одному АГ1, а 10 значений АГ1 — одному АГ0. */
export function createODataDependencyBenchmarkData(): ODataCollectionResult<BenchmarkRow> {
	const items = Array.from({ length: 20_000 }, (_, index): BenchmarkRow => {
		const ag2 = Math.floor((index * 7_000) / 20_000);
		const ag1 = Math.floor(ag2 / 35);
		const ag0 = Math.floor(ag1 / 10);

		return {
			ZPRODH01: String(ag0),
			ZPRODH01_Text: `АГ0 ${ag0}`,
			ZPRODH11: String(ag1),
			ZPRODH11_Text: `АГ1 ${ag1}`,
			ZPRODH21: String(ag2),
			ZPRODH21_Text: `АГ2 ${ag2}`,
			ZPRODH31: String(index),
			ZPRODH31_Text: `АГ3 ${index}`
		};
	});
	const keyPairs: CollectionPair[] = benchmarkCodeKeys.map((codeKey) => ({ codeKey, textKey: `${codeKey}_Text` }));
	const separated = buildSeparatedArrays(items, keyPairs, true, true);

	return {
		items,
		keyPairs,
		keyPairsMap: Object.fromEntries(keyPairs.map(({ codeKey, textKey }) => [codeKey, textKey])),
		separated,
		chain: benchmarkCodeKeys.map((codeKey) => ({ codeKey, count: separated[codeKey].length })),
		count: items.length,
		cacheUpdatedAt: Date.now()
	};
}
