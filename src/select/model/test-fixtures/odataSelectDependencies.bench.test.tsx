import { act } from "react";

import {
	createODataCollectionQueryKey,
	createODataCollectionUpdatesQueryKey,
	odataMetadataQueryOptions,
	type ODataCollectionConfig,
	type ODataCollectionModel
} from "@ryuzaki13/react-foundation-api/odata";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";

import { benchmarkCodeKeys, createODataDependencyBenchmarkData } from "./odataDependencyBenchmarkData";
import { ODataDependencyBenchmarkProbe } from "./ODataDependencyBenchmarkProbe";

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { performance } from "node:perf_hooks";

type BenchmarkScenario = {
	name: string;
	initial: Record<string, string[]>;
	next: Record<string, string[]>;
};

const scenarios: BenchmarkScenario[] = [
	{ name: "АГ0: первый выбор", initial: {}, next: { ZPRODH01: ["0"] } },
	{ name: "АГ0 -> АГ0+АГ1", initial: { ZPRODH01: ["0"] }, next: { ZPRODH01: ["0"], ZPRODH11: ["0"] } },
	{ name: "АГ1: первый выбор", initial: {}, next: { ZPRODH11: ["0"] } },
	{ name: "АГ1 -> АГ1+АГ2", initial: { ZPRODH11: ["0"] }, next: { ZPRODH11: ["0"], ZPRODH21: ["0"] } }
];

/**
 * Опциональный сравнительный замер, а не пороговый тест CI. Запускать одной командой
 * до и после изменения. В горячем участке только обновление четырёх hook, их
 * effects и повторные рендеры; генерация, индексация и холодный mount исключены.
 */
it.skipIf(process.env.ODATA_DEPENDENCY_BENCHMARK !== "1")(
	"измеряет связанные списки на справочнике 20 000 строк",
	async () => {
		Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

		const data = createODataDependencyBenchmarkData();
		expect(data.items).toHaveLength(20_000);
		expect(Object.keys(data.items[0])).toHaveLength(8);
		expect(data.chain.map(({ count }) => count)).toEqual([20, 200, 7_000, 20_000]);

		const odata: ODataCollectionConfig = { service: "BENCHMARK_SRV", target: "Hierarchy", sortByCode: true };
		const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity, enabled: false } } });
		queryClient.setQueryData(createODataCollectionQueryKey(odata), data);
		queryClient.setQueryData(
			odataMetadataQueryOptions({ service: odata.service }).queryKey,
			{ entities: { Hierarchy: { title: "Иерархия", columns: [] } }, functionImports: {} },
			{ updatedAt: data.cacheUpdatedAt - 1 }
		);
		queryClient.setQueryData(createODataCollectionUpdatesQueryKey(), {
			items: [],
			byEntityName: {},
			fetchedAt: data.cacheUpdatedAt,
			coverageStartedAt: data.cacheUpdatedAt - 1_000
		});

		const container = document.createElement("div");
		document.body.appendChild(container);
		const root = createRoot(container);
		const results = new Map<string, { count: number; isLoading: boolean }>();
		const onResult = (codeKey: string, count: number, isLoading: boolean) => {
			results.set(codeKey, { count, isLoading });
		};
		const models: Required<ODataCollectionModel>[] = benchmarkCodeKeys.map((codeKey) => ({
			codeKey,
			maxVisibleItems: 20_000,
			minSearchCodeLength: 1,
			minSearchTextLength: 1,
			searchDebounceDelay: 0
		}));
		const renderDependencies = async (dependencies: Record<string, string[]>) => {
			await act(async () => {
				root.render(
					<QueryClientProvider client={queryClient}>
						{models.map((model) => (
							<ODataDependencyBenchmarkProbe
								key={model.codeKey}
								odata={odata}
								model={model}
								dependencies={dependencies}
								onResult={onResult}
							/>
						))}
					</QueryClientProvider>
				);
			});
		};
		const warmupIterations = 40;
		const measuredIterations = 400;
		const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Замер не должен обращаться в сеть"));

		try {
			await renderDependencies({});
			const measurements = [];

			for (const scenario of scenarios) {
				const durations: number[] = [];

				for (let iteration = 0; iteration < warmupIterations + measuredIterations; iteration++) {
					await renderDependencies(scenario.initial);
					const startedAt = performance.now();
					await renderDependencies(scenario.next);
					const duration = performance.now() - startedAt;

					if (iteration >= warmupIterations) durations.push(duration);
				}

				durations.sort((left, right) => left - right);
				measurements.push({
					scenario: scenario.name,
					medianMs: durations[Math.floor(durations.length / 2)],
					p95Ms: durations[Math.ceil(durations.length * 0.95) - 1],
					optionCounts: Object.fromEntries(results)
				});
			}

			expect(fetchSpy).not.toHaveBeenCalled();
			expect([...results.values()].every(({ isLoading }) => !isLoading)).toBe(true);

			const report = {
				stage: process.env.ODATA_DEPENDENCY_BENCHMARK_STAGE ?? "unspecified",
				createdAt: new Date().toISOString(),
				sourceSha256: createHash("sha256").update(readFileSync("src/select/model/useODataSelectBase.ts")).digest("hex"),
				node: process.version,
				platform: `${process.platform}/${process.arch}`,
				cpu: cpus()[0]?.model,
				mode: "React development, Vitest/jsdom, четыре настоящих исходных hook, maxVisibleItems=20000",
				rows: data.items.length,
				fields: 8,
				uniqueValues: data.chain.map(({ count }) => count),
				warmupIterations,
				measuredIterations,
				networkCalls: fetchSpy.mock.calls.length,
				measurements
			};
			const json = JSON.stringify(report, null, 2);
			const output = process.env.ODATA_DEPENDENCY_BENCHMARK_OUTPUT;

			if (output) writeFileSync(output, `${json}\n`);

			console.log(json);
		} finally {
			await act(async () => root.unmount());
			queryClient.clear();
			container.remove();
			fetchSpy.mockRestore();
		}
	},
	60_000
);
