import { useState } from "react";

import { Button } from "../../button/Button";
import { GridContainer } from "../../grid";
import { Input } from "../../input/Input";

type BlockingPopoverContentProps = {
	readonly onClose: () => void;
};

/** Управляемое поле позволяет проверить ввод внутри блокирующего Popover. */
export function BlockingPopoverContent({ onClose }: BlockingPopoverContentProps) {
	const [name, setName] = useState("");

	return (
		<GridContainer gap="md" style={{ width: "min(32rem, 80dvw)" }}>
			<h3>Настройка записи</h3>
			<Input label="Название" placeholder="Введите название" value={name} onChange={setName} />
			<p>Фон недоступен до закрытия. Прокрутка содержимого не закрывает окно.</p>
			<Button onClick={onClose}>Закрыть</Button>
		</GridContainer>
	);
}
