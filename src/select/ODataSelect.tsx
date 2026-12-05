import { ODataSingleSelectProps, useODataCollectionModel } from "@ryuzaki13/react-foundation-api/odata";
import { type CollectionItem } from "@ryuzaki13/react-foundation-lib/odata-service";

import { InputUILoading } from "../input";
import { UiBaseProps } from "../types";

import { useODataSelect } from "./model/useODataSelect";
import { Select } from "./Select";
import { SelectOptionContent } from "./SelectOptionContent";

type ODataSelectProps = Omit<ODataSingleSelectProps, "value"> &
	UiBaseProps<string | undefined> & { clearable?: boolean; required?: boolean; error?: string };

function getODataOptionTextKey(item: CollectionItem | undefined, textKey: string, codeKey: string) {
	if (!item) {
		return textKey || codeKey;
	}

	return textKey || Object.keys(item).find((key) => key !== codeKey) || codeKey;
}

export function ODataSelect({
	odata,
	segment,
	model: initialModel,
	size,
	label,
	labelVisuallyHidden,
	description,
	disabled,
	required,
	error,
	value,
	dependencies,
	onChange,
	clearable
}: ODataSelectProps) {
	const model = useODataCollectionModel(initialModel);
	const odataModel = useODataSelect({
		odata,
		segment,
		model,
		value,
		dependencies,
		onChange
	});

	if (odataModel.isLoading) {
		return (
			<InputUILoading
				size={size}
				label={label}
				labelVisuallyHidden={labelVisuallyHidden}
				description={description}
				required={required}
			/>
		);
	}

	const hideCode = segment.hideCode ?? odata.hideCode;
	const resolvedTextKey = getODataOptionTextKey(odataModel.selectedItem ?? odataModel.options[0], odataModel.textKey, odataModel.codeKey);

	return (
		<Select
			size={size}
			label={label}
			labelVisuallyHidden={labelVisuallyHidden}
			description={description}
			required={required}
			error={error}
			options={odataModel.options}
			value={odataModel.selectedItem}
			onChange={odataModel.handleChange}
			getOptionKey={(item) => item[odataModel.codeKey]}
			getOptionLabel={(item) => item[resolvedTextKey]}
			getOptionCode={hideCode ? undefined : (item) => item[odataModel.codeKey]}
			getOptionAriaLabel={(item) =>
				hideCode || item[resolvedTextKey] === item[odataModel.codeKey]
					? String(item[resolvedTextKey])
					: `${item[resolvedTextKey]} ${item[odataModel.codeKey]}`
			}
			renderValue={(item) => (
				<SelectOptionContent label={item[resolvedTextKey]} code={hideCode ? undefined : item[odataModel.codeKey]} />
			)}
			renderOption={(item) => (
				<SelectOptionContent
					label={item[resolvedTextKey]}
					code={hideCode ? undefined : item[odataModel.codeKey]}
					highlight={odataModel.debouncedQuery}
				/>
			)}
			searchable
			query={odataModel.query}
			onQuery={odataModel.setQuery}
			defaultFilter={false}
			disabled={disabled || odataModel.isLoading}
			placeholder={odataModel.placeholder}
			isLoading={odataModel.isLoading}
			errorState={odataModel.isError ? "Ошибка загрузки" : undefined}
			emptyState={!odataModel.isLoading && !odataModel.isError ? "Нет данных" : undefined}
			clearable={clearable}
		/>
	);
}
