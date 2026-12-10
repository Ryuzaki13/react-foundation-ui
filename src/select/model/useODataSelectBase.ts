import { useEffect, useMemo, useState } from "react";

import { type ODataCollectionModel, type ODataSelectBaseProps, useODataCollection } from "@ryuzaki13/react-foundation-api/odata";
import { startsWithIgnoringZeros } from "@ryuzaki13/react-foundation-lib/formatters";
import { type CollectionItem } from "@ryuzaki13/react-foundation-lib/odata-service";

import { createODataSelectDependencySignature, resolveODataSelectDependencyKeys } from "../lib/odataSelectDependencies";

type UseODataSelectBaseOptions = Omit<ODataSelectBaseProps, "model" | "value"> & {
	model: Required<ODataCollectionModel>;
	value?: string[];
};

export function useODataSelectBase({ odata, segment, model, value, dependencies }: UseODataSelectBaseOptions) {
	const [query, setQuery] = useState("");
	const [debouncedQuery, setDebouncedQuery] = useState("");

	const { codeKey, searchDebounceDelay, minSearchCodeLength, minSearchTextLength: minSearchLength } = model;

	const { data: rawData, textKey, isLoading, isError, getItems, separatedItems, debounce } = useODataCollection({ odata, model });

	const itemsCount = separatedItems.length;
	const selectionKey = segment.selectText && textKey ? textKey : codeKey;

	const dependencySignature = useMemo(() => {
		if (!rawData) return "";
		return createODataSelectDependencySignature(codeKey, rawData.keyPairsMap, dependencies);
	}, [rawData, codeKey, dependencies]);

	// Ограничение выводится из текущего снимка без effect/state и промежуточного устаревшего списка.
	const dependencyKeys = useMemo(
		() => (rawData ? resolveODataSelectDependencyKeys(rawData.items, codeKey, dependencySignature) : undefined),
		[rawData, codeKey, dependencySignature]
	);

	useEffect(() => {
		debounce(
			"search",
			() => {
				setDebouncedQuery(query.trim().toLowerCase());
			},
			searchDebounceDelay
		);
	}, [debounce, query, searchDebounceDelay]);

	const selectedItems = useMemo(() => {
		if (!value?.length || !selectionKey) {
			return [];
		}

		const selectedValues = new Set(value);
		return separatedItems.filter((item) => selectedValues.has(item[selectionKey]));
	}, [separatedItems, selectionKey, value]);

	const filteredItems = useMemo(() => {
		if (!rawData) {
			return [];
		}

		const isFiltered = debouncedQuery.length >= minSearchLength;

		if (!isFiltered && dependencyKeys === undefined) {
			return getItems(undefined, selectedItems);
		}

		const isAheadText = debouncedQuery.length >= minSearchLength;
		const isAheadCode = !segment.hideCode && debouncedQuery.length >= minSearchCodeLength && !Number.isNaN(Number(debouncedQuery));

		return getItems((codeValue: string, textValue: string) => {
			// Predicate применяется до maxVisibleItems, чтобы лимит не скрывал подходящие значения.
			if (dependencyKeys !== undefined && !dependencyKeys.has(codeValue)) return false;
			if (!isFiltered) return true;

			if (codeValue && textValue) {
				if (isAheadCode && startsWithIgnoringZeros(codeValue, debouncedQuery)) {
					return true;
				}

				if (isAheadText && textValue.toLowerCase().includes(debouncedQuery)) {
					return true;
				}
			}

			return false;
		}, selectedItems);
	}, [debouncedQuery, dependencyKeys, getItems, minSearchCodeLength, minSearchLength, rawData, segment.hideCode, selectedItems]);

	// const placeholder = useMemo(() => {
	// 	const filteredItemsLength = filteredItems.length;

	// 	if (!itemsCount) {
	// 		return `${segment.placeholder} <пусто>`;
	// 	}

	// 	if (filteredItemsLength < itemsCount) {
	// 		return `${segment.placeholder} <${filteredItemsLength}+>`;
	// 	}

	// 	return `${segment.placeholder} <${itemsCount > model.maxVisibleItems ? `${model.maxVisibleItems}+` : itemsCount}>`;
	// }, [filteredItems.length, itemsCount, model.maxVisibleItems, segment.placeholder]);

	return {
		query,
		setQuery,
		debouncedQuery,
		selectedItems,
		filteredItems,
		itemsCount,
		isLoading,
		isError,
		codeKey,
		textKey,
		selectionKey,
		placeholder: segment.placeholder
	};
}

export type ODataSelectBaseModel = ReturnType<typeof useODataSelectBase>;

export function mapSelectedItemsToValues(items: CollectionItem[], selectionKey: string) {
	return items.map((item) => item[selectionKey]);
}
