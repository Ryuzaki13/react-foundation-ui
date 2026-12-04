# @ryuzaki13/react-foundation-ui

React UI primitives, выделенные из бывшего `src/shared/ui`.

Пакет публикуется в npm как обычная публичная библиотека, но его основная цель практическая: разделить повторно используемый UI-слой между собственными проектами автора. Это не попытка сделать универсальную дизайн-систему для всех сценариев. API, стили и Storybook в первую очередь оптимизируются под семейство проектов, где рядом используются `@ryuzaki13/react-foundation-lib` и `@ryuzaki13/react-foundation-api`.

## Импорты

Корневой импорт намеренно не открыт. Используйте точечные entrypoints:

```tsx
import { Button } from "@ryuzaki13/react-foundation-ui/button";
import { ContextMenu } from "@ryuzaki13/react-foundation-ui/context-menu";
import type { UiControlProps } from "@ryuzaki13/react-foundation-ui/types";
```

Стили подключаются отдельно и один раз на уровне host-приложения.

## DOM-идентификаторы компонентов

`id?: string` назначается существующему DOM-элементу компонента. Дополнительная
обёртка для идентификатора не создаётся. Если `id` не передан, сохраняется
прежняя разметка и автоматические идентификаторы полей и связей доступности.

| Компоненты                                                                                                                                                                                                                                   | Куда передаётся `id`                                                                                            |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `UiText` / `Text`, `Badge`, `BadgeList`, `Section`, `Toolbar`, `Disclosure`, `DisclosureGroup`, `Detail` / `Detail.Item`, `ImagePlaceholder`, `List`, `GridList`, `ExpandableActionPanel`, `LabeledExpandableActionPanel`, `OneStepScroller` | На существующий корневой элемент соответствующего компонента                                                    |
| `Message`, `Notice`, `Status`, `Alert`, `AlertWithActions`, `LoadingMessage`, `NoData`                                                                                                                                                       | На параграф самого сообщения, сохраняя его роль и ARIA-атрибуты                                                 |
| `Modal`, `TabsModal`                                                                                                                                                                                                                         | На элемент с ролью `dialog`; общий portal-root и внутренние связи заголовка и содержимого не меняются           |
| `ModalToolbar`, `ModalContent`, `ModalFooter`                                                                                                                                                                                                | На корень секции; для прокручиваемого содержимого это внешняя область секции                                    |
| `TabsBox`, `TabsLayout`                                                                                                                                                                                                                      | На корневой контейнер вкладок, включая загрузку и пустое состояние `TabsBox`                                    |
| `TabsLayout.Toolbar`, `TabsLayout.Content`, `TabsLayout.Footer`                                                                                                                                                                              | На существующую область секции панели; у `Content` — на область прокрутки                                       |
| `Table`, `TreeTable`, `BaseTable`, `SimpleTable`                                                                                                                                                                                             | На нативный `table`, независимо от обёрток, колонок и идентификаторов строк                                     |
| `DropZone`                                                                                                                                                                                                                                   | На нативный `input[type="file"]`; подпись, описание и ошибка связываются с этим полем                           |
| `RadioGroup`, `RadioGroup.Option`                                                                                                                                                                                                            | На элемент с ролью `radiogroup` или `radio`; внутренние идентификаторы подписей и регистрации опций сохраняются |
| `List.Content`, `List.VirtualizedContent`, `GridList.Content`                                                                                                                                                                                | На существующую область прокрутки содержимого                                                                   |
| `GridList.Toolbar`, `GridList.Footer`                                                                                                                                                                                                        | На корневой элемент секции                                                                                      |

У `TabsLayout.Tab` существующий `id` остаётся ключом вкладки, а не DOM-id.
Для элементов-маркеров без собственного DOM-узла, например `Toolbar.Start`
и `Toolbar.End`, отдельный `id` не вводится.

`Button.size?: UiSize` задаёт **только ширину** по общей шкале
`xs | sm | md | lg | xl`, используя те же токены, что и остальные контролы.
Высота, шрифт, отступы и иконка от `size` не меняются. Без `size` сохраняется
прежнее оформление и поведение кнопки. `ButtonRemove` поддерживает ту же ширину.

```tsx
import { Button } from "@ryuzaki13/react-foundation-ui/button";
import { Status } from "@ryuzaki13/react-foundation-ui/misc";

<Status id="save-status">Изменения сохранены.</Status>;
<Button id="save-action" size="sm" aria-describedby="save-status">
	Сохранить
</Button>;
```

## Пустой Lexical-документ

`createEmptyTextEditorLexicalRaw()` из `/text-editor` возвращает независимый
`TextEditorLexicalRaw` с одним пустым абзацем. Фабрика использует Lexical и общую
JSON-сериализацию редактора, работает в Node/SSR без DOM и не требует монтирования
React-компонента. Допустимость сохранения пустого документа определяет consumer.

## Изменения List в 3.24.0

По явному решению владельца в minor 3.24.0 удалены опубликованные типы
`ListToolbarProps` и `ListFooterProps`, а `List.Toolbar` и `List.Footer`
больше не принимают `className`. Это намеренное исключение из обычной
совместимости minor-релизов: потребителям этих контрактов требуется правка
до обновления пакета.

Панели больше не задают обязательные отступы, границы и сетку действий.
Оформляйте содержимое собственным контейнером внутри панели; её нейтральная
обёртка сохраняет единую строку в компоновке `List`. Compound API
`List.Toolbar`, `List.Content`, `List.Footer` и `List.VirtualizedContent`
сохранён. Неподдерживаемые props не переносятся на DOM.

## Поле поиска

`@ryuzaki13/react-foundation-ui/input-search` хранит локальный черновик и вызывает
`onChange` с обрезанным запросом по Enter или потере фокуса. Очистка подтверждает
пустую строку; обычный ввод запрос не отправляет. Повторное подтверждение того же
поиска не вызывает callback.

Изменение внешнего `value`, например при переходе по истории URL, заменяет
черновик и подтверждённый запрос без пересоздания DOM и потери фокуса.
Неизменный `value` при обычном rerender сохраняет незавершённый ввод. Для
синхронизации внешнего запроса не требуется `key={value}`.

`defaultValue` сохраняет прежнее назначение только начального значения
(при наличии обоих props оно имеет начальный приоритет). Последующие изменения
`defaultValue` не сбрасывают черновик; последующее изменение `value` его заменяет.
Storybook `UI/InputSearch` показывает controlled и локальный режимы поиска.

## Нумерованные страницы и очистка даты

`Pagination` из `/pagination` предоставляет общую управляемую навигацию:
`page`, `pageCount` и `onPageChange`. Компонент показывает соседние номера и
края длинного списка, поддерживает клавиатуру и обозначает текущую страницу.
Общее количество записей и предметные фильтры остаются у потребителя.

`SingleDateInput` и `RangeDateInput` из `/date-input` принимают необязательный
`clearable`. Он включает очистку внутри поля через существующий `InputText`;
сброс передаёт `null`. Без этого prop прежнее поведение сохраняется.
Переключение режима диапазона по-прежнему включает `allowSelectionModeChange`.
Подробные примеры находятся в Storybook `UI/Pagination` и `UI/DateInput`.

## Подключение стилей

### Готовый CSS

Самый простой вариант подходит для песочниц или приложений, которым достаточно дефолтных токенов пакета:

```ts
import "@ryuzaki13/react-foundation-ui/styles.css";
```

В этом режиме значения CSS-переменных уже скомпилированы в `dist/styles.css`. Host-проект может переопределять их обычным CSS поверх, но это runtime override, а не build-time настройка.

### Sass с настройкой host-проекта

Для рабочих проектов предпочтительнее Sass API. Он позволяет задать значения переменных на этапе сборки:

```scss
@use "@ryuzaki13/react-foundation-ui/styles/config" with (
	$root-token-overrides: (
		"--font-family": (
			"Inter",
			sans-serif
		),
		"--font-family-mono": (
			"JetBrains Mono",
			monospace
		),
		"--radius-md": 8px
	),
	$light-theme-overrides: (
		tokens: (
			"--bg-canvas": #ffffff,
			"--bg-surface": #f6f7f9,
			"--bg-elevated": #eceff3,
			"--text-primary": #111827,
			"--text-secondary": #374151,
			"--text-muted": #6b7280
		)
	)
);

@use "@ryuzaki13/react-foundation-ui/styles.scss";
```

Важно: `styles/config` должен быть настроен до первого подключения любых foundation styles в Sass module graph. Иначе Sass уже загрузит конфиг с дефолтами и повторная настройка через `with (...)` не сработает.

### Host со своими темами

Если проект сам управляет темами, например через `data-theme="light:default"`, `data-scheme="light"` и `data-theme-mode="default"`, лучше подключать базовый слой отдельно от selectors:

```scss
@use "@ryuzaki13/react-foundation-ui/styles/config" with (
	$root-token-overrides: (
		"--font-family": (
			"Inter",
			sans-serif
		)
	),
	$light-theme-overrides: (
		tokens: (
			"--bg-canvas": #ffffff,
			"--bg-surface": #f6f7f9,
			"--bg-elevated": #eceff3
		)
	),
	$dark-theme-overrides: (
		tokens: (
			"--bg-canvas": #0b0b0b,
			"--bg-surface": #151515,
			"--bg-elevated": #202020
		)
	)
);

@use "@ryuzaki13/react-foundation-ui/styles/foundation";
@use "@ryuzaki13/react-foundation-ui/styles/themes" as foundationThemes;

:root[data-theme="light:default"] {
	@include foundationThemes.light-theme;
}

:root[data-theme="dark:default"] {
	@include foundationThemes.dark-theme;
}
```

`styles/foundation` подключает normalize, root tokens, base styles и utility classes, но не навязывает дефолтные selectors `data-theme="light"` / `data-theme="dark"`. Selectors остаются ответственностью host-приложения.

Обычно в host-проекте это оформляется отдельным entrypoint, например `src/app/styles/shared.scss`, который сначала настраивает foundation config, затем подключает foundation styles, темы и доменные CSS-переменные приложения.

### Точные палитры host-приложения

Публичный mixin `theme($mode, $overrides: (), $contrast: auto)` принимает `light` или `dark` и карту `tokens` с явными CSS-переменными. У обоих режимов одинаковый набор ролей: поверхности, текст, границы, акценты, выделение, статусы, градиенты и тени. Каждая тема задаёт одну исходную палитру; повышенная контрастность рассчитывается из неё при Sass-сборке.

Каждый исходный цвет и каждое состояние настраиваются независимо. В обычном режиме пакет сохраняет авторские hover/pressed, границы и мягкие заливки. Цвета Sass в форматах HEX, RGB и HSL с числовыми каналами выводятся в CSS как HEX. Каналы, включая прозрачность, округляются до ближайших 8-битных значений. При повышенной контрастности общие правила согласуют эти роли с текстом и соседними поверхностями. Раздел `status` больше не поддерживается: его использование завершает Sass-компиляцию с указанием передать явные значения в `tokens`.

`--bg-secondary` задаёт нейтральный фон внутренних служебных секций: шапок, панелей команд и действий. Например, Modal сохраняет основную поверхность `--bg-elevated`, а его шапка, `ModalToolbar` и `ModalFooter` используют `--bg-secondary`. Эта роль не меняет цвет текста, выбранность или уровень возвышения. Для секций приложения доступен публичный класс `bgSecondary` из `styles/foundation`; подробнее — в [контракте цветовых токенов](./src/styles/config/semantic-color-tokens.md).

Приоритет значений: палитра режима → `$light-theme-overrides` / `$dark-theme-overrides` из `styles/config` → overrides конкретного вызова `theme`. Неуказанные токены наследуются из палитры выбранного режима; внутри каждого selector свойство выводится один раз. Расчёт контраста выполняется после объединения палитры. Переопределение одного вызова не изменяет конфигурацию других тем.

```scss
@use "@ryuzaki13/react-foundation-ui/styles/themes" as foundationThemes;

:root[data-theme="dark:custom"] {
	color-scheme: dark;

	@include foundationThemes.theme(
		dark,
		(
			tokens: (
				"--bg-canvas": #12111c,
				"--selection-fill": #dc78c8,
				"--selection-fill-hover": #ef9ddd,
				"--selection-fill-pressed": #b95ca7,
				"--selection-on-fill": #12111c,
				"--selection-bg": #35243f,
				"--selection-bg-hover": #493052,
				"--error-bg": #34151f,
				"--error-bg-hover": #48212d,
				"--error-bg-pressed": #5d2b39,
				"--error-text": #ff8198,
				"--error-fill": #ff8198,
				"--error-fill-hover": #ff90a4,
				"--error-fill-pressed": #ec7087,
				"--error-on-fill": #12111c
			)
		)
	);
}
```

Цвета фокуса, декоративной линии, выбранности и браузерного выделения текста задаются независимо. `accent-text` используется на обычных поверхностях, `accent-on-fill` — на насыщенной акцентной заливке. Для выбранного состояния доступны мягкий вариант `selection-bg` / `selection-text` и насыщенный `selection-fill` / `selection-on-fill`, включая отдельные состояния недоступности.

Статусный outline/soft использует `--<status>-bg` и `--<status>-text` для текста и рамки; hover/pressed меняют только подложку. Solid использует `--<status>-fill` и `--<status>-on-fill`, причём меняется только заливка. `tone="brand"` и `Text color="brand"` удалены; выразительное оформление задаётся через `accent`. `appearance="ghost"` отображает содержимое по установленному `tone` с прозрачными фоном и рамкой; дублирующий `transparent` удалён.

В `ghost` без `tone` и при `tone="neutral"` содержимое использует `--text-secondary`. Акцент использует `--accent-text` и его hover/pressed-состояния, статусы — постоянный `--<status>-text`. Кнопка при наведении и нажатии сохраняет нейтральные подложки `--bg-hover` и `--bg-pressed`; в `disabled` фон и рамка прозрачны, а содержимое использует `--text-disabled` при любом тоне.

У `neutral` нет отдельной насыщенной заливки: обычный вариант использует `bg-surface`, `text-primary` и `border-interactive`, а `ghost` — прозрачные фон и рамку. `solid` и `outline` при нейтральном тоне сохраняют одно обычное оформление; отдельная пара токенов для нейтрального solid не вводится.

### Автоматическая контрастность

`$contrast` определяет результат сборки:

| Значение              | Вывод                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------ |
| `auto` — по умолчанию | Исходные токены и вложенный `&[data-contrast="high"]` только с изменившимися значениями тех же токенов |
| `normal`              | Только авторская палитра с HEX для цветов Sass в пространствах RGB и HSL                               |
| `high`                | Полная рассчитанная палитра непосредственно в selector вызова                                          |

В примере выше host включает повышенную контрастность атрибутом на том же элементе, который выбирает тему:

```html
<html data-theme="dark:custom" data-contrast="high"></html>
```

Дополнительные цветовые переменные и вторая авторская палитра не нужны. Генератор вычисляет относительную яркость в sRGB и смешивает исходный цвет с чёрным либо белым. Контраст проверяется после округления каналов до тех же 8-битных значений, которые попадут в CSS. Текст получает минимум 7:1 в предусмотренных парах, функциональные границы — 3:1; уже подходящие цвета сохраняются. Политика включает disabled-текст и границы, поэтому рассчитанная палитра также задаёт `--disabled-opacity: 1`.

В `high` и `auto` расчётные роли принимают Sass HEX, RGB, HSL и простые цепочки `var(--известный-токен)` из карты темы. Неизвестные ссылки, циклы, fallback и составные CSS-выражения завершают сборку ошибкой. Полупрозрачная `bg-surface` сводится с непрозрачным `bg-canvas`, остальные расчётные подложки — с полученной surface. Полные пары и ограничения описаны в [контракте контрастности](./src/styles/config/semantic-color-tokens.md#повышенная-контрастность).

Расчёт не выполняет JavaScript в браузере. Host управляет атрибутом, в том числе при учёте системного предпочтения; `$contrast: auto` сам не подписывается на `prefers-contrast`. Градиенты, overlay, изображения и произвольные доменные цвета приложения требуют собственной проверки.

Storybook [Development/Theme contrast](./src/development/theme-contrast/stories/ThemeContrast.stories.tsx) показывает исходную и рассчитанную палитры рядом для светлой, тёмной, сиреневой и зелёной тем. Запустите `pnpm run storybook`, откройте эту историю и проверьте hover/pressed, Tab-фокус, кнопку внутри обрезающего контейнера, поля, выбранность и выделение текста. История использует тот же Sass API, что и host-приложение.

Mixin не выбирает selector и не выставляет `color-scheme`: ими управляет host. `light-theme` и `dark-theme` остаются сокращёнными вызовами соответствующего режима. Состав ролей и правила перехода описаны в [COLOR_TOKENS_MIGRATION.md](./COLOR_TOKENS_MIGRATION.md).

## Плавающие окна

Subpath `@ryuzaki13/react-foundation-ui/floating-windows` экспортирует немодальные
`FloatingWindows` и `FloatingWindow`. Область изолирует геометрию и порядок окон;
приложение владеет составом окон и их содержимым. Поддерживаются pointer/keyboard
перемещение, SSR и необязательное сохранение координат.

Размер области задаётся приложением; отдельного portal и блокировки страницы нет.
Контракт, пример подключения и границы ответственности описаны в
[документации floating-windows](https://github.com/Ryuzaki13/react-foundation-ui/blob/master/src/floating-windows/README.md).

## Сканирование штрихкодов

Subpath `@ryuzaki13/react-foundation-ui/barcode-scanner` предоставляет одноразовый модальный сканер для browser-only React-приложений. Он запрашивает камеру только после монтирования, отдаёт первый распознанный код, освобождает `MediaStream` перед закрытием и показывает локализованные ошибки с повторным запуском.

```tsx
import { useState } from "react";

import { BarcodeScannerDialog, type BarcodeScanResult } from "@ryuzaki13/react-foundation-ui/barcode-scanner";

export function BarcodeField() {
	const [opened, setOpened] = useState(false);
	const [result, setResult] = useState<BarcodeScanResult | null>(null);

	return (
		<>
			<button type="button" onClick={() => setOpened(true)}>
				Сканировать
			</button>
			{opened ? (
				<BarcodeScannerDialog
					formats={["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "qr_code"]}
					onDetected={setResult}
					onClose={() => setOpened(false)}
				/>
			) : null}
			{result ? <output>{result.value}</output> : null}
		</>
	);
}
```

Пакет сам устанавливает `@yudiel/react-qr-scanner` и согласованную с ним версию `zxing_reader.wasm`. `prepareZXingModule` автоматически направляет полифилл на asset host-сборки, поэтому сканер не обращается к CDN. Host-сборка PWA должна добавлять `wasm` в precache. Камера доступна только в secure context: HTTPS либо `localhost`.

## Генерация QR-кодов

`QrCode` из `@ryuzaki13/react-foundation-ui/qr-code` локально кодирует строку и
показывает доступное изображение. По умолчанию размер равен 256 CSS px, уровень
коррекции — `M`; `errorCorrectionLevel` поддерживает `L`, `M`, `Q`, `H`.
Quiet zone и контрастное изображение сохраняются во всех темах.

```tsx
import { QrCode } from "@ryuzaki13/react-foundation-ui/qr-code";

<QrCode value="https://example.org/" alt="QR-код ссылки на сайт" />;
```

Компонент использует существующую dependency `zxing-wasm/writer`; host-сборщик
доставляет её WASM через `?url`, без CDN. Payload не передаётся по сети или в
browser storage. Первый SSR нейтрален; генерация начинается после mount.
При смене `value` прежний код скрывается сразу, поздние результаты игнорируются,
Blob URL освобождается. `onError` сообщает только безопасный `kind`:
`encoding-failed` либо `unavailable`. Смена callback, `alt`, `size` и `className`
не перезапускает кодирование. Host управляет сроком жизни payload и снимает
компонент, когда QR больше нельзя показывать.

## Просмотр изображений

`ImageViewer` из точечного entrypoint `@ryuzaki13/react-foundation-ui/image` предоставляет controlled lightbox для одного изображения или галереи. Реализация использует Yet Another React Lightbox как внутренний runtime, но наружу публикует только foundation-контракты `ImageViewerImage`, `ImageViewerFeatures`, `ImageViewerLabels` и `ImageViewerStyle`.

Поскольку lightbox подключён как optional peer dependency, host устанавливает совместимую версию явно:

```bash
npm install yet-another-react-lightbox@^3.32.1
```

Отдельно импортировать CSS Yet Another React Lightbox не нужно: необходимые core/plugin styles уже входят в общий `@ryuzaki13/react-foundation-ui/styles.css`. JavaScript runtime YARL и его плагины загружаются отдельным динамическим chunk только при первом `open` и после загрузки остаются смонтированными для корректного завершения close lifecycle.

```tsx
import { useState } from "react";

import { ImageViewer, type ImageViewerImage } from "@ryuzaki13/react-foundation-ui/image";

const images: readonly ImageViewerImage[] = [
	{
		src: "/images/42/primary-webp",
		alt: "Учебный корпус",
		intrinsicWidth: 1920,
		intrinsicHeight: 1080,
		candidates: [
			{ src: "/images/42/640-webp", width: 640 },
			{ src: "/images/42/1280-webp", width: 1280 }
		],
		thumbnail: "/images/42/320-webp"
	}
];

export function MaterialGallery() {
	const [open, setOpen] = useState(false);
	const [index, setIndex] = useState(0);

	return (
		<>
			<button type="button" onClick={() => setOpen(true)}>
				Открыть галерею
			</button>
			<ImageViewer open={open} images={images} index={index} onIndexChange={setIndex} onClose={() => setOpen(false)} />
		</>
	);
}
```

По умолчанию включены Zoom и Fullscreen; Captions включаются при наличии `title`, `description` или `alt`, а Thumbnails и Counter — для галереи из нескольких изображений. Download отключён до явного `features={{ download: true }}`. Поля `thumbnail` и `download` принимают уже разрешённые URL и не знают о правилах storage host-приложения.

Внешний вид настраивается стабильными CSS-переменными `--image-viewer-*`. Они могут быть глобальными либо scoped через переданные `className`/`style`; это важно, поскольку viewer рендерится в portal за пределами DOM-ветки trigger:

```scss
.projectImageViewer {
	--image-viewer-z-index: 320;
	--image-viewer-backdrop: rgb(5 10 20 / 96%);
	--image-viewer-control-color: rgb(255 255 255 / 82%);
	--image-viewer-control-active-color: #7dd3fc;
	--image-viewer-control-disabled-color: rgb(255 255 255 / 38%);
	--image-viewer-control-background: transparent;
	--image-viewer-control-border: 0;
	--image-viewer-control-radius: 0.3125rem;
	--image-viewer-control-filter: drop-shadow(0 0.125rem 0.25rem rgb(0 0 0 / 70%));
	--image-viewer-icon-size: 1.75rem;
	--image-viewer-icon-stroke-width: 2;
	--image-viewer-toolbar-padding: 0.625rem;
	--image-viewer-focus: 0.125rem solid #7dd3fc;
	--image-viewer-focus-offset: 0.125rem;
	--image-viewer-image-radius: 0.3125rem;
	--image-viewer-caption-background: rgb(5 10 20 / 72%);
	--image-viewer-caption-color: #fff;
	--image-viewer-counter-color: rgb(255 255 255 / 82%);
	--image-viewer-thumbnail-background: rgb(255 255 255 / 8%);
	--image-viewer-thumbnail-border-color: rgb(255 255 255 / 60%);
	--image-viewer-thumbnail-active-border-color: #7dd3fc;
	--image-viewer-loading-color: #fff;
	--image-viewer-error-color: #ef4444;
}
```

Публичный CSS-контракт не включает переменные `--yarl__*`: они остаются implementation detail и могут меняться вместе с внутренней библиотекой.

## Storybook

Stories и MDX не экспортируются как public API пакета. Вместо этого пакет собирает готовую статическую документацию:

```bash
pnpm run build-storybook
```

Результат лежит в `storybook-static` и включается в npm package через `files`. После установки пакета host-проект может отдать эту директорию:

```bash
npx http-server node_modules/@ryuzaki13/react-foundation-ui/storybook-static -p 6007
```

Такой запуск покажет готовые stories пакета, но не подмешает theme tokens конкретного host-проекта. Если нужно видеть компоненты в проектной теме, host должен запускать небольшую обертку:

1. отдать файлы из `node_modules/@ryuzaki13/react-foundation-ui/storybook-static`;
2. скомпилировать свой SCSS entrypoint, например `src/app/styles/shared.scss`;
3. внедрить ссылку на host CSS в `iframe.html`;
4. выставить нужные атрибуты на `document.documentElement`: `data-theme`, `data-scheme`, `data-theme-mode` и связанные accessibility presets;
5. отдавать host public assets, например шрифты, не перекрывая `storybook-static/assets`.

Именно host отвечает за конкретные значения CSS-переменных. Это позволяет одному и тому же Storybook пакета отображаться по-разному в разных проектах без копирования stories и MDX.

Пример обертки для запуска storybook в host проекте:

```mjs
#!/usr/bin/env node

// tools/serveFoundationUiStorybook.mjs

import { existsSync, readFileSync, statSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = process.cwd();
const projectRequire = createRequire(join(projectRoot, "package.json"));
const options = parseArgs(process.argv.slice(2));
const styleEntry = resolve(projectRoot, options.styles);
const publicRoot = resolve(projectRoot, options.public);
const storybookRoot = resolveFoundationStorybookRoot();

await assertFile(styleEntry, "Style entry");
await assertDirectory(storybookRoot, "Foundation UI Storybook");
await compileHostStyles();

const server = createServer(async (request, response) => {
	try {
		const requestUrl = new URL(request.url ?? "/", `http://${options.host}:${options.port}`);

		if (requestUrl.pathname === "/__foundation-host-styles.css") {
			const css = await compileHostStyles();
			send(response, 200, css, "text/css; charset=utf-8");
			return;
		}

		if (requestUrl.pathname.startsWith("/assets/")) {
			const storybookAssetPath = resolve(storybookRoot, `.${requestUrl.pathname}`);

			if (isInside(storybookRoot, storybookAssetPath) && isFile(storybookAssetPath)) {
				await serveFile(response, storybookRoot, requestUrl.pathname);
				return;
			}

			await serveFile(response, publicRoot, requestUrl.pathname);
			return;
		}

		const pathname = requestUrl.pathname === "/" ? "/index.html" : requestUrl.pathname;

		if (pathname === "/iframe.html") {
			const html = await readFile(join(storybookRoot, "iframe.html"), "utf8");
			send(response, 200, injectHostPreview(html), "text/html; charset=utf-8");
			return;
		}

		await serveFile(response, storybookRoot, pathname);
	} catch (error) {
		const status = error?.code === "ENOENT" ? 404 : 500;
		send(response, status, status === 404 ? "Not found" : String(error?.stack ?? error), "text/plain; charset=utf-8");
	}
});

server.listen(options.port, options.host, () => {
	console.log(`Foundation UI Storybook: http://${options.host}:${options.port}`);
});

function parseArgs(args) {
	const result = {
		host: "127.0.0.1",
		port: 6007,
		public: "public",
		styles: "src/app/styles/shared.scss",
		theme: "light:default",
		scheme: undefined,
		themeMode: undefined,
		attrs: []
	};

	for (let index = 0; index < args.length; index += 1) {
		const arg = args[index];

		if (arg === "--host") result.host = readArgValue(args, ++index, arg);
		else if (arg === "--port") result.port = Number(readArgValue(args, ++index, arg));
		else if (arg === "--public") result.public = readArgValue(args, ++index, arg);
		else if (arg === "--styles") result.styles = readArgValue(args, ++index, arg);
		else if (arg === "--theme") result.theme = readArgValue(args, ++index, arg);
		else if (arg === "--scheme") result.scheme = readArgValue(args, ++index, arg);
		else if (arg === "--theme-mode") result.themeMode = readArgValue(args, ++index, arg);
		else if (arg === "--attr") result.attrs.push(readArgValue(args, ++index, arg));
		else if (arg === "--help") printHelpAndExit();
		else throw new Error(`Unknown argument: ${arg}`);
	}

	if (!Number.isInteger(result.port) || result.port <= 0) {
		throw new Error(`Invalid --port value: ${result.port}`);
	}

	return result;
}

function readArgValue(args, index, name) {
	const value = args[index];

	if (!value || value.startsWith("--")) {
		throw new Error(`Missing value for ${name}`);
	}

	return value;
}

function printHelpAndExit() {
	console.log(
		[
			"Usage: node tools/serveFoundationUiStorybook.mjs [options]",
			"",
			"Options:",
			"  --styles <path>      Host SCSS/CSS entry. Default: src/app/styles/shared.scss",
			"  --public <path>      Host public directory. Default: public",
			"  --theme <value>      data-theme value. Default: light:default",
			"  --scheme <value>     data-scheme value. Default: first part of --theme",
			"  --theme-mode <value> data-theme-mode value. Default: second part of --theme",
			"  --attr <name=value>  Additional html attribute. Can be repeated.",
			"  --host <host>        Server host. Default: 127.0.0.1",
			"  --port <port>        Server port. Default: 6007"
		].join("\n")
	);
	process.exit(0);
}

function resolveFoundationStorybookRoot() {
	const packageJsonPath = projectRequire.resolve("@ryuzaki13/react-foundation-ui/package.json");
	return join(dirname(packageJsonPath), "storybook-static");
}

async function assertFile(filePath, label) {
	const fileStat = await stat(filePath);

	if (!fileStat.isFile()) {
		throw new Error(`${label} is not a file: ${filePath}`);
	}
}

async function assertDirectory(directoryPath, label) {
	const directoryStat = await stat(directoryPath);

	if (!directoryStat.isDirectory()) {
		throw new Error(`${label} is not a directory: ${directoryPath}`);
	}
}

async function compileHostStyles() {
	const extension = extname(styleEntry);

	if (extension === ".css") {
		return readFile(styleEntry, "utf8");
	}

	const sass = await loadSass();
	const result = sass.compile(styleEntry, {
		style: "compressed",
		loadPaths: [projectRoot, join(projectRoot, "src"), join(projectRoot, "node_modules")],
		importers: [createSourceAliasImporter()]
	});

	return result.css;
}

async function loadSass() {
	for (const packageName of ["sass-embedded", "sass"]) {
		try {
			const module = await import(projectRequire.resolve(packageName));
			return module.default ?? module;
		} catch {
			// Try the next Sass implementation from the host project.
		}
	}

	throw new Error("Install `sass` or `sass-embedded` in the host project to compile Storybook styles.");
}

function createSourceAliasImporter() {
	return {
		canonicalize(url, context) {
			if (url.startsWith("@/")) {
				const filePath = resolveSassFile(resolve(projectRoot, "src", url.slice(2)));
				return filePath ? pathToFileURL(filePath) : null;
			}

			if (context.containingUrl?.protocol === "file:") {
				const containingPath = fileURLToPath(context.containingUrl);
				const filePath = resolveSassFile(resolve(dirname(containingPath), url));

				if (filePath && isInside(projectRoot, filePath)) {
					return pathToFileURL(filePath);
				}
			}

			return null;
		},
		load(canonicalUrl) {
			const filePath = fileURLToPath(canonicalUrl);

			return {
				contents: readFileSync(filePath, "utf8"),
				syntax: resolveSassSyntax(filePath)
			};
		}
	};
}

function resolveSassFile(filePath) {
	const extension = extname(filePath);
	const candidates = extension
		? [filePath, join(dirname(filePath), `_${basename(filePath)}`)]
		: [
				filePath,
				`${filePath}.scss`,
				`${filePath}.sass`,
				`${filePath}.css`,
				join(dirname(filePath), `_${basename(filePath)}.scss`),
				join(dirname(filePath), `_${basename(filePath)}.sass`),
				join(filePath, "_index.scss"),
				join(filePath, "_index.sass"),
				join(filePath, "index.scss"),
				join(filePath, "index.sass")
			];

	return candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile());
}

function isFile(filePath) {
	return existsSync(filePath) && statSync(filePath).isFile();
}

function resolveSassSyntax(filePath) {
	if (filePath.endsWith(".sass")) return "indented";
	if (filePath.endsWith(".css")) return "css";
	return "scss";
}

function injectHostPreview(html) {
	const attributes = resolveHtmlAttributes();
	const script = `<script>(()=>{const root=document.documentElement;const attrs=${JSON.stringify(attributes)};for(const [name,value] of Object.entries(attrs)){if(value)root.setAttribute(name,value);}})();</script>`;
	const link = `<link rel="stylesheet" href="./__foundation-host-styles.css" data-foundation-host-styles>`;

	return html.replace("</head>", `${script}\n${link}\n</head>`);
}

function resolveHtmlAttributes() {
	const [schemeFromTheme, modeFromTheme] = options.theme.split(":");
	const attributes = {
		"data-theme": options.theme,
		"data-scheme": options.scheme ?? schemeFromTheme,
		"data-theme-mode": options.themeMode ?? modeFromTheme ?? "default",
		"data-contrast": "auto",
		"data-motion": "auto",
		"data-line-height": "normal",
		"data-letter-spacing": "normal",
		"data-word-spacing": "normal",
		"data-paragraph-spacing": "normal"
	};

	for (const attr of options.attrs) {
		const separatorIndex = attr.indexOf("=");

		if (separatorIndex < 1) {
			throw new Error(`Invalid --attr value: ${attr}`);
		}

		attributes[attr.slice(0, separatorIndex)] = attr.slice(separatorIndex + 1);
	}

	return attributes;
}

async function serveFile(response, root, requestPathname) {
	const filePath = resolve(root, `.${requestPathname}`);

	if (!isInside(root, filePath)) {
		send(response, 403, "Forbidden", "text/plain; charset=utf-8");
		return;
	}

	const fileStat = await stat(filePath);

	if (!fileStat.isFile()) {
		send(response, 404, "Not found", "text/plain; charset=utf-8");
		return;
	}

	send(response, 200, await readFile(filePath), contentType(filePath));
}

function isInside(root, filePath) {
	const pathFromRoot = relative(root, filePath);
	return pathFromRoot === "" || (!pathFromRoot.startsWith("..") && !pathFromRoot.includes(`..${sep}`));
}

function contentType(filePath) {
	const extension = extname(filePath);

	if (extension === ".html") return "text/html; charset=utf-8";
	if (extension === ".js") return "text/javascript; charset=utf-8";
	if (extension === ".css") return "text/css; charset=utf-8";
	if (extension === ".json") return "application/json; charset=utf-8";
	if (extension === ".svg") return "image/svg+xml";
	if (extension === ".png") return "image/png";
	if (extension === ".jpg" || extension === ".jpeg") return "image/jpeg";
	if (extension === ".woff") return "font/woff";
	if (extension === ".woff2") return "font/woff2";

	return "application/octet-stream";
}

function send(response, status, body, type) {
	response.writeHead(status, {
		"Cache-Control": "no-store",
		"Content-Type": type
	});
	response.end(body);
}
```

И небольшой скрип запуска:

```json
{
	"scripts": {
		"serve-ui-storybook": "node tools/serveFoundationUiStorybook.mjs --styles src/app/styles/shared.scss --theme light:default --port 6007"
	}
}
```

Для разработки пакета используется `pnpm@12.4.1`, закреплённый в `package.json#packageManager`.

```bash
pnpm install --frozen-lockfile
pnpm run storybook
pnpm run build-storybook
pnpm run serve-storybook
```

Команда `pack:dry-run` проверяет пакет, собирает Storybook и выводит состав публикуемого артефакта с помощью `npm pack --dry-run`.

```bash
pnpm run pack:dry-run
```

## Зависимые OData-сегменты

`ODataDependentMultiSelect` принимает один `ODataDependentBaseProps`, сам разворачивает его `segments` и отображает готовую группу. `ODataDependentSegmentMultiSelect` и `ODataDependentSegmentSelect` работают с одним уже развёрнутым `ODataDependentSegmentItem`: этот уровень нужен композициям, которые объединяют несколько сервисов, сортируют сегменты по metadata-chain или накладывают пользовательский порядок.

Общее состояние для single- и multi-select хранит `useODataDependentSelection` из отдельного entrypoint `@ryuzaki13/react-foundation-ui/odata-dependent`. Формат намеренно всегда массивный — `Record<string, string[]>`, поэтому один снимок без адаптеров передаётся в `dependencies` обоих OData-контролов.

```tsx
import { flattenODataDependentServices } from "@ryuzaki13/react-foundation-api/odata";
import { useODataDependentSelection } from "@ryuzaki13/react-foundation-ui/odata-dependent";
import { ODataDependentSegmentSelect } from "@ryuzaki13/react-foundation-ui/select";

const items = flattenODataDependentServices([serviceConfig]);
const segmentOrder = items.map((item) => item.id);

export function SequentialFilters() {
	const selection = useODataDependentSelection({
		selectionMode: "sequential",
		segmentOrder
	});

	return items.map((item) => (
		<ODataDependentSegmentSelect
			key={`${item.serviceKey}.${item.id}`}
			item={item}
			values={selection.values}
			onChange={selection.updateValues}
			selectionMode="sequential"
			segmentOrder={segmentOrder}
			clearable
		/>
	));
}
```

В режиме `sequential` первый сегмент доступен сразу, а каждый следующий — только после заполнения всего предыдущего пути. Изменение любого уровня сбрасывает значения всех последующих уровней из переданного `segmentOrder`. Для segment-level композиции все контролы должны получать общий `values`/`onChange` от одного экземпляра hook; отдельные uncontrolled-экземпляры не могут разделять состояние между соседними React-компонентами. Если фактический порядок приходит из OData metadata, передавайте результат `sortODataDependentSegmentItemsByChains`, а не полагайтесь на порядок ключей объекта.

## Зависимости

UI-пакет напрямую опирается на `@ryuzaki13/react-foundation-lib`.

Часть entrypoints с OData-компонентами импортирует `@ryuzaki13/react-foundation-api/odata`. Если host-проект использует такие компоненты, он должен установить совместимую версию `@ryuzaki13/react-foundation-api` рядом с UI-пакетом. В Storybook самого пакета эта зависимость используется для демонстрационных сценариев.
