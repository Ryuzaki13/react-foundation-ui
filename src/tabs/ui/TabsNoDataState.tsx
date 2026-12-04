import { NoData } from "../../misc";

interface TabsNoDataStateProps {
	id?: string;
	containerClassName: string;
	panelsClassName: string;
	panelClassName: string;
	panelBodyClassName: string;
}

/**
 * Служебное empty-состояние для `TabsBox`.
 */
export function TabsNoDataState({ id, containerClassName, panelsClassName, panelClassName, panelBodyClassName }: TabsNoDataStateProps) {
	return (
		<div id={id} className={containerClassName}>
			<div className={panelsClassName}>
				<div className={panelClassName}>
					<div className={panelBodyClassName}>
						<NoData className="radiusSm" />
					</div>
				</div>
			</div>
		</div>
	);
}
