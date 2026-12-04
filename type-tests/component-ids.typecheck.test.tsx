import { Badge } from "../src/badge";
import { DropZone } from "../src/drop-zone";
import { Alert, AlertWithActions, LoadingMessage, Message, NoData, Notice, Status } from "../src/misc";
import { Text, UiText } from "../src/text";

/** Потребитель каждого публичного subpath может задать DOM-id без расширения props вручную. */
const descriptions = (
	<>
		<UiText id="text-description">Описание</UiText>
		<Text id="text-alias-description">Описание</Text>
		<Badge id="badge-description">Описание</Badge>
		<Message id="message-description">Описание</Message>
		<Notice id="notice-description">Описание</Notice>
		<NoData id="no-data-description" text="Описание" />
		<LoadingMessage id="loading-description" text="Описание" />
		<Status id="status-description">Описание</Status>
		<Alert id="alert-description">Описание</Alert>
		<AlertWithActions id="alert-actions-description" message="Описание" />
		<DropZone id="materials-upload" label="Материалы" value={[]} onChange={() => undefined} />
	</>
);

void descriptions;
