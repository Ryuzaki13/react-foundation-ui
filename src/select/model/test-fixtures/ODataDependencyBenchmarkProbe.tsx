import { useEffect } from "react";

import { type ODataCollectionConfig, type ODataCollectionModel } from "@ryuzaki13/react-foundation-api/odata";

import { useODataSelectBase } from "../useODataSelectBase";

type ODataDependencyBenchmarkProbeProps = {
	odata: ODataCollectionConfig;
	model: Required<ODataCollectionModel>;
	dependencies: Record<string, string[]>;
	onResult: (codeKey: string, optionCount: number, isLoading: boolean) => void;
};

/** Запускает настоящий хук без DOM списка; эффект только наблюдает завершённый результат. */
export function ODataDependencyBenchmarkProbe({ odata, model, dependencies, onResult }: ODataDependencyBenchmarkProbeProps) {
	const result = useODataSelectBase({
		odata,
		model,
		segment: { placeholder: model.codeKey },
		value: dependencies[model.codeKey],
		dependencies
	});

	useEffect(() => {
		onResult(model.codeKey, result.filteredItems.length, result.isLoading);
	}, [model.codeKey, onResult, result.filteredItems, result.isLoading]);

	return null;
}
