import { ODataDependentBaseProps } from "@ryuzaki13/react-foundation-api/odata";

import { UiBaseProps } from "../types";

import { useODataTreeData } from "./model/useODataTreeData";
import { TreeSelect } from "./TreeSelect";
import { TreeSelectValue } from "./types";

export interface ODataTreeSelectProps
	extends
		Omit<ODataDependentBaseProps, "model" | "value" | "dependencies">,
		Omit<UiBaseProps<TreeSelectValue | undefined>, "placeholder"> {
	model?: ODataDependentBaseProps["model"];
	placeholder?: string;
	query?: string;
	defaultQuery?: string;
	onQuery?: (value: string) => void;
	clearable?: boolean;
	required?: boolean;
	fieldError?: string;
	/**
	 * Ключи OData-уровней, раскрываемых после появления загруженных узлов.
	 * Настройка влияет только на представление и не изменяет OData-запросы.
	 */
	defaultExpandedCodeKeys?: readonly string[];
}

export function ODataTreeSelect({
	label,
	labelVisuallyHidden,
	description,
	disabled,
	required,
	fieldError,
	size,
	placeholder,
	query,
	defaultQuery,
	onQuery,
	value,
	onChange,
	odata,
	segments,
	model,
	clearable,
	defaultExpandedCodeKeys
}: ODataTreeSelectProps) {
	const treeData = useODataTreeData({
		odata,
		segments,
		model
	});

	return (
		<TreeSelect
			label={label}
			labelVisuallyHidden={labelVisuallyHidden}
			description={description}
			required={required}
			fieldError={fieldError}
			disabled={disabled || treeData.isLoading}
			size={size}
			placeholder={placeholder ?? treeData.placeholder}
			nodes={treeData.nodes}
			value={value}
			onChange={onChange}
			query={query}
			defaultQuery={defaultQuery}
			onQuery={onQuery}
			defaultExpandedCodeKeys={defaultExpandedCodeKeys}
			isLoading={treeData.isLoading}
			error={treeData.isError ? "Ошибка загрузки" : undefined}
			clearable={clearable}
		/>
	);
}
