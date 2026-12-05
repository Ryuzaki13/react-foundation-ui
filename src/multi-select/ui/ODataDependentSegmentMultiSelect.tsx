import { useCallback } from "react";

import { useODataDependentSelection } from "../../odata-dependent";
import { DEFAULT_ODATA_DEPENDENT_SELECT_WIDTH_EM } from "../../select/lib/odataDependentSelectDimensions";

import { ODataMultiSelect } from "./ODataMultiSelect";

import type { ODataDependentSegmentControlProps } from "../../odata-dependent";

export type ODataDependentSegmentMultiSelectProps = ODataDependentSegmentControlProps;

export function ODataDependentSegmentMultiSelect(props: ODataDependentSegmentMultiSelectProps) {
	const {
		item,
		disabled,
		label,
		labelVisuallyHidden,
		description,
		required,
		fieldError,
		size,
		width = DEFAULT_ODATA_DEPENDENT_SELECT_WIDTH_EM
	} = props;
	const selection = useODataDependentSelection(props);
	const { updateSegment } = selection;
	const widthStyle = `calc(${width}em + var(--width-add))`;

	const handleSelectionChange = useCallback(
		(keys: string[]) => {
			updateSegment(item.id, keys);
		},
		[item.id, updateSegment]
	);

	return (
		<div style={{ maxWidth: widthStyle, minWidth: widthStyle }}>
			<ODataMultiSelect
				odata={item.odata}
				segment={item.segment}
				model={item.model}
				dependencies={selection.values}
				value={selection.values[item.id]}
				onChange={handleSelectionChange}
				disabled={disabled || selection.isSegmentDisabled(item.id)}
				label={label}
				labelVisuallyHidden={labelVisuallyHidden}
				description={description}
				required={required}
				fieldError={fieldError}
				size={size}
			/>
		</div>
	);
}
