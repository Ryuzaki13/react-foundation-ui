import { type ComponentProps } from "react";

import { Button, type ButtonProps, ButtonRemove } from "../src/button";
import { type UiSize } from "../src/types";

type Equal<Left, Right> = (<Value>() => Value extends Left ? 1 : 2) extends <Value>() => Value extends Right ? 1 : 2 ? true : false;
type Expect<Value extends true> = Value;

declare const size: UiSize;

const button = <Button size={size}>Действие</Button>;
const removeButton = <ButtonRemove size={size} onConfirm={() => undefined} />;

void button;
void removeButton;

/** Размер кнопки и её обёртки использует общую шкалу ширины UI без собственного поднабора. */
export type ButtonWidthContract = Expect<Equal<ButtonProps["size"], UiSize | undefined>>;
export type ButtonRemoveWidthContract = Expect<Equal<ComponentProps<typeof ButtonRemove>["size"], UiSize | undefined>>;
