# Учебное руководство 1: Синхронизация каталога товаров

Узнайте, как синхронизировать ваш каталог товаров с маркетплейсом Wildberries.

## Что вы создадите

Полный скрипт синхронизации каталога, который:
- Получает дерево категорий и характеристики предмета
- Создаёт карточку товара и дожидается, пока Wildberries присвоит ей артикул (`nmID`)
- Загружает фотографии товара
- Устанавливает цену и скидку

**Время выполнения:** 30 минут
**Сложность:** Начальный уровень

---

## Цели обучения

К концу этого руководства вы сможете:
- ✅ Получать категории, предметы и их характеристики
- ✅ Создавать карточки товаров с обязательными атрибутами
- ✅ Загружать медиафайлы и отслеживать загрузку
- ✅ Устанавливать цены и скидки и проверять результат
- ✅ Обрабатывать типичные ошибки при работе с товарами

---

## Предварительные требования

Перед началом убедитесь, что у вас есть:
- ✅ Установленный Node.js ≥ 20.0.0
- ✅ API ключ Wildberries (аккаунт продавца) с категориями **Контент** и **Цены и скидки**
- ✅ Установленный SDK (`npm install daytona-wildberries-typescript-sdk`)
- ✅ Базовые знания TypeScript
- ✅ Пройденное [Руководство по быстрому старту](../quickstart.md)

---

## Введение

Синхронизация каталога товаров - одна из самых распространенных задач для продавцов Wildberries. Это руководство проведет вас через полный рабочий процесс программного управления вашими товарами с использованием SDK.

**Почему это важно:**
- Автоматизация загрузки товаров для больших каталогов
- Синхронизация цен с вашей системой учета
- Эффективное управление медиафайлами
- Уменьшение ошибок при ручном вводе данных

**Что вы достигнете:**
К концу у вас будет рабочий скрипт, который создаёт товары, загружает изображения и обновляет цены - основа для построения полной интеграции электронной коммерции.

> ⚠️ **Это руководство вносит изменения в ваш реальный кабинет продавца.** Создание карточки добавляет настоящий товар, а Шаг 4 меняет цену, которую видят покупатели. Используйте тестовые данные, которые не жалко удалить, и проверяйте значения перед каждой записью.

---

## Шаг 1: Получение категорий товаров (10 минут)

Сначала получим структуру категорий, чтобы понять, куда относятся наши товары.

### Понимание категорий

Wildberries использует иерархическую систему категорий:
- **Родительские категории:** Верхний уровень (напр., "Электроника", "Бытовая химия")
- **Предметы:** Конкретные типы товаров внутри родительской категории (напр., "Смартфоны"). Карточка всегда создаётся в предмете, который задаётся `subjectID`
- **Характеристики:** Атрибуты, заданные для предмета (напр., цвет, объём памяти). У каждой есть числовой `charcID`

### Пример кода

Создайте файл `product-sync.ts`:

```typescript
import { WildberriesSDK, WITH_PHOTO_FILTER, WBAPIError } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

async function getCategories() {
  // 1. Родительские категории
  const parents = await sdk.products.getParentAll({ locale: 'ru' });

  console.log('Доступные родительские категории:');
  for (const category of parents.data ?? []) {
    console.log(`  - ${category.name} (ID: ${category.id})`);
  }

  // 2. Предметы одной родительской категории (возьмите название из списка выше)
  const electronics = parents.data?.find(c => c.name === 'Электроника');
  if (!electronics) return;

  const subjects = await sdk.products.getObjectAll({
    parentID: electronics.id,
    locale: 'ru',
    limit: 50
  });

  console.log('\nПредметы категории "Электроника":');
  for (const subject of subjects.data ?? []) {
    console.log(`  - ${subject.subjectName} (subjectID: ${subject.subjectID})`);
  }

  // 3. Характеристики одного предмета
  const subjectId = subjects.data?.[0]?.subjectID;
  if (!subjectId) return;

  const characteristics = await sdk.products.getObjectCharc(subjectId, { locale: 'ru' });

  console.log('\nОбязательные характеристики:');
  for (const charc of characteristics.data ?? []) {
    if (charc.required) {
      console.log(`  - ${charc.name} (charcID: ${charc.charcID}, тип: ${charc.charcType}, единица: ${charc.unitName || '-'})`);
    }
  }
}

getCategories().catch(console.error);
```

### Ожидаемый вывод

Названия и ID ниже приведены для примера; реальный список приходит от Wildberries.

```
Доступные родительские категории:
  - Электроника (ID: 1)
  - Бытовая химия (ID: 2)
  - Одежда (ID: 3)
  ...

Предметы категории "Электроника":
  - Смартфоны (subjectID: 101)
  - Ноутбуки (subjectID: 102)
  - Планшеты (subjectID: 103)
  ...

Обязательные характеристики:
  - Цвет (charcID: 14177449, тип: 4, единица: -)
  - Объем встроенной памяти (charcID: 14177450, тип: 1, единица: ГБ)
  ...
```

### Ключевые выводы

- Всегда сначала получайте категории, чтобы узнать корректный `subjectID`
- У каждого предмета свои характеристики; при создании карточки используйте их `charcID`
- `charcType` задаёт тип значения: `0` — строка, `1` — число, `4` — массив строк
- Характеристики с `existNamedField: true` (бренд, наименование, габариты) передаются отдельными полями карточки, а не в `characteristics`

---

## Шаг 2: Создание карточки товара (10 минут)

Теперь создадим новую карточку товара со всей необходимой информацией.

### Структура карточки товара

`sdk.products.createCardsUpload()` принимает массив групп. В каждой группе:
- **`subjectID`:** Предмет из Шага 1
- **`variants`:** По одной записи на карточку:
  - `vendorCode` — ваш артикул продавца (обязательный, уникальный)
  - `brand`, `title`, `description`
  - `dimensions` — габариты упаковки в сантиметрах и вес брутто в килограммах
  - `characteristics` — пары `{ id: charcID, value }`
  - `sizes` — размеры с ценой до скидки (`price`) и баркодами (`skus`)

Остатки не входят в карточку. Они задаются позже для каждого размера на складе продавца (см. [руководство по управлению остатками](../../guides/stock-management.md)).

**Создание карточки асинхронно.** Успешный ответ означает только, что запрос принят. Затем Wildberries создаёт карточку и присваивает ей `nmID`; синхронизация новой карточки с другими сервисами может занять до 30 минут, и до этого нельзя добавить остатки и установить цены. Если карточка не создалась, причину можно узнать через `sdk.products.createErrorList()`.

### Пример кода

Добавьте эти функции в ваш `product-sync.ts`:

```typescript
const VENDOR_CODE = 'TB-PHONE-PRO15-BLK'; // ваш артикул, уникальный для каждой карточки

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function createProduct(subjectId: number): Promise<number | undefined> {
  // Генерируем баркод для размера (пропустите, если у вас есть свои баркоды)
  const barcodes = await sdk.products.createContentBarcode({ count: 1 });

  const result = await sdk.products.createCardsUpload([{
    subjectID: subjectId,
    variants: [{
      vendorCode: VENDOR_CODE,
      brand: 'TechBrand',
      title: 'Смартфон TechBrand Pro 15',
      description: 'Смартфон с экраном 6,5" и памятью 128 ГБ',
      dimensions: { length: 18, width: 10, height: 5, weightBrutto: 0.4 },
      // Используйте charcID, которые вернул getObjectCharc() для вашего предмета
      characteristics: [
        { id: 14177449, value: ['черный'] },
        { id: 14177450, value: 128 }
      ],
      sizes: [{ price: 59999, skus: barcodes.data ?? [] }]
    }]
  }]);

  if (result.error) {
    console.error('Загрузка карточки отклонена:', result.errorText, result.additionalErrors);
    return undefined;
  }

  console.log('Загрузка карточки принята. Ждём, пока Wildberries создаст карточку...');
  return waitForCard(VENDOR_CODE);
}

// Опрашиваем список карточек, пока новая карточка не появится (до ~30 минут)
async function waitForCard(vendorCode: string, attempts = 60): Promise<number | undefined> {
  for (let i = 0; i < attempts; i++) {
    const list = await sdk.products.getCardsList({
      settings: {
        filter: { textSearch: vendorCode, withPhoto: WITH_PHOTO_FILTER.ALL },
        cursor: { limit: 10 }
      }
    });

    const card = list.cards?.find(c => c.vendorCode === vendorCode);
    if (card?.nmID) {
      console.log('Товар успешно создан!');
      console.log('nmID:', card.nmID);
      console.log('chrtID размера:', card.sizes?.[0]?.chrtID);
      return card.nmID;
    }

    await sleep(30_000);
  }

  // Карточка так и не создана: ищем причину в списке несозданных карточек
  const failed = await sdk.products.createErrorList({ cursor: { limit: 100 } });
  const batch = failed.data?.items.find(item => item.vendorCodes.includes(vendorCode));
  console.error('Карточка не создана:', batch?.errors[vendorCode] ?? 'ошибок пока нет');
  return undefined;
}
```

### Ожидаемый вывод

```
Загрузка карточки принята. Ждём, пока Wildberries создаст карточку...
Товар успешно создан!
nmID: 123456789
chrtID размера: 987654321
```

### Распространенные ошибки

**❌ Загрузка принята, но карточка так и не появилась**
- **Решение:** Посмотрите причины через `sdk.products.createErrorList()`
- **Исправление:** Исправьте данные (чаще всего не хватает обязательной характеристики) и загрузите снова

**❌ "Отсутствует обязательная характеристика"**
- **Решение:** Проверьте характеристики предмета через `sdk.products.getObjectCharc(subjectId)`
- **Исправление:** Добавьте в `characteristics` все характеристики с `required: true`

**❌ Неверный ID предмета**
- **Решение:** Получите корректный `subjectID` через `sdk.products.getObjectAll()`

**❌ "Превышен лимит запросов"**
- **Примечание:** Для создания карточек действует лимит 10 запросов в минуту (интервал 6 секунд). Один запрос может создать до 100 карточек, поэтому отправляйте карточки пачками, а не по одной
- SDK ставит запросы в очередь в рамках лимита и автоматически повторяет ответы `429`

---

## Шаг 3: Загрузка медиафайлов товара (5 минут)

Чтобы товар был виден на маркетплейсе, нужны изображения. Загрузим фотографии в карточку, созданную на Шаге 2.

### Требования к медиафайлам

Требования Wildberries к изображениям:
- **Форматы:** JPG, PNG, BMP, GIF (статичный), WebP
- **Размер:** До 32 МБ на изображение
- **Разрешение:** Не менее 700x900 px
- **Качество:** Не менее 65%
- **Количество:** До 30 изображений на карточку
- **Порядок:** Изображение в слоте 1 — главное фото товара

У карточки также может быть одно видео (MOV или MP4, до 50 МБ).

### Пример кода

`sdk.products.createMediaFile(nmId, photoNumber, formData)` загружает один файл в указанный слот. В `formData` файл передаётся в поле `uploadfile`. Загрузка асинхронна: опрашивайте `sdk.products.getMediaUploadStatus(taskId)`, пока статус не станет `success`.

```typescript
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

async function uploadProductMedia(nmId: number) {
  const imagePaths = [
    './images/product-front.jpg',
    './images/product-back.jpg',
    './images/product-side.jpg'
  ];

  const taskIds: string[] = [];

  for (const [index, imagePath] of imagePaths.entries()) {
    const formData = new FormData();
    formData.append(
      'uploadfile',
      new Blob([new Uint8Array(readFileSync(imagePath))], { type: 'image/jpeg' }),
      basename(imagePath)
    );

    // Слоты нумеруются с 1; слот 1 — главное фото
    const result = await sdk.products.createMediaFile(nmId, index + 1, formData);
    taskIds.push(result.data.taskId);

    console.log(`Загружено: ${imagePath}`);
    console.log(`  - Слот: ${index + 1}`);
    console.log(`  - ID задачи: ${result.data.taskId}`);
  }

  for (const taskId of taskIds) {
    await waitForMedia(taskId);
  }

  console.log('\nВсе изображения добавлены в карточку!');
}

async function waitForMedia(taskId: string, attempts = 30) {
  for (let i = 0; i < attempts; i++) {
    await sleep(2_000); // для getMediaUploadStatus лимит 200 запросов в минуту
    try {
      const status = await sdk.products.getMediaUploadStatus(taskId);
      if (status.data.status === 'success') return;
    } catch (error) {
      // 404 означает, что загрузка ещё не завершена; остальное — реальная ошибка
      if (!(error instanceof WBAPIError) || error.statusCode !== 404) throw error;
    }
  }
  throw new Error(`Загрузка медиафайла ${taskId} не завершилась вовремя`);
}
```

### Ожидаемый вывод

```
Загружено: ./images/product-front.jpg
  - Слот: 1
  - ID задачи: 0b1c2d3e-0000-4000-8000-000000000001

Загружено: ./images/product-back.jpg
  - Слот: 2
  - ID задачи: 0b1c2d3e-0000-4000-8000-000000000002

Загружено: ./images/product-side.jpg
  - Слот: 3
  - ID задачи: 0b1c2d3e-0000-4000-8000-000000000003

Все изображения добавлены в карточку!
```

### Загрузка по ссылкам

Если изображения уже размещены в интернете, `sdk.products.createMediaSave({ nmId, data: [url1, url2] })` загружает их по прямым ссылкам. **Метод заменяет все текущие медиафайлы карточки**, поэтому передайте и ссылки на фото, которые нужно сохранить.

### Советы

- Загружайте качественные изображения для лучшей конверсии
- Первое изображение самое важное (оно показывается в результатах поиска)
- Чтобы добавить изображение в карточку, где уже есть фото, укажите номер слота больше текущего количества медиафайлов

---

## Шаг 4: Обновление цен (5 минут)

Цены на товары меняются часто. Установим цену и скидку для новой карточки.

> ⚠️ **Этот шаг меняет реальную цену товара на Wildberries.** Перепроверьте значения перед запуском.

### Структура ценообразования

- **Цена (`price`):** Цена до скидки, в валюте вашего кабинета
- **Скидка (`discount`):** Скидка продавца в процентах
- **Цена со скидкой:** Рассчитывается Wildberries из цены и скидки
- **Карантин:** Если новая цена со скидкой хотя бы в 3 раза ниже прежней, цена попадает в карантин, и товар продаётся по старой цене, пока вы не снимете его с карантина в личном кабинете

Цены устанавливаются через `sdk.products.createUploadTask()`. Метод создаёт асинхронную задачу загрузки; результат проверяется через `sdk.products.getHistoryTasks()`, а ошибки по отдельным товарам — через `sdk.products.getGoodsTask()`.

### Пример кода

```typescript
async function updatePricing(nmId: number) {
  // ⚠️ Меняет реальную цену на Wildberries
  const task = await sdk.products.createUploadTask([
    { nmID: nmId, price: 54999, discount: 15 }
  ]);

  const uploadId = task.data?.id;
  if (task.error || !uploadId) {
    console.error('Загрузка цен отклонена:', task.errorText);
    return;
  }
  console.log(`Создана загрузка цен: uploadID ${uploadId}`);

  // Ждём, пока загрузка обработается
  for (let i = 0; i < 10; i++) {
    await sleep(3_000);
    const history = await sdk.products.getHistoryTasks({ uploadID: uploadId });
    const status = history.data?.status;
    if (status === undefined) continue; // ещё не обработана

    if (status === 3) {
      console.log('Цена успешно обновлена!');
    } else {
      // 4 = отменена, 5 = есть ошибки у части товаров, 6 = ошибки у всех товаров
      console.warn(`Загрузка завершилась со статусом ${status}`);
      const details = await sdk.products.getGoodsTask({ uploadID: uploadId, limit: 100 });
      for (const item of details.data ?? []) {
        if (item.errorText) console.warn(`  nmID ${item.nmID}: ${item.errorText}`);
      }
    }
    break;
  }

  // Читаем текущую цену
  const goods = await sdk.products.createGoodsFilter({ nmList: [nmId] });
  const good = goods.data?.listGoods?.[0];
  const size = good?.sizes?.[0];
  console.log('Цена:', size?.price);
  console.log('Скидка:', good?.discount + '%');
  console.log('Цена со скидкой:', size?.discountedPrice);
}
```

### Ожидаемый вывод

```
Создана загрузка цен: uploadID 146567
Цена успешно обновлена!
Цена: 54999
Скидка: 15%
Цена со скидкой: 46749
```

### Массовое обновление цен

Не нужно отправлять по запросу на товар: одна задача загрузки принимает до 1000 товаров. Большие списки разбивайте на пачки по 1000.

```typescript
async function bulkUpdatePrices(prices: Array<{ nmID: number; price: number; discount?: number }>) {
  // ⚠️ Меняет реальные цены всех перечисленных товаров
  const uploadIds: number[] = [];

  for (let i = 0; i < prices.length; i += 1000) {
    const task = await sdk.products.createUploadTask(prices.slice(i, i + 1000));
    if (task.data?.id) uploadIds.push(task.data.id);
  }

  console.log(`Создано задач загрузки цен: ${uploadIds.length} (${uploadIds.join(', ')})`);
  return uploadIds;
}
```

---

## Полный пример

Вот полный рабочий код, объединяющий все шаги:

```typescript
import { WildberriesSDK, WITH_PHOTO_FILTER, WBAPIError } from 'daytona-wildberries-typescript-sdk';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

const SUBJECT_ID = 101;                   // subjectID из Шага 1
const VENDOR_CODE = 'TB-PHONE-PRO15-BLK'; // ваш артикул
const IMAGES = ['./images/front.jpg', './images/back.jpg'];

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function findCard(vendorCode: string) {
  const list = await sdk.products.getCardsList({
    settings: {
      filter: { textSearch: vendorCode, withPhoto: WITH_PHOTO_FILTER.ALL },
      cursor: { limit: 10 }
    }
  });
  return list.cards?.find(c => c.vendorCode === vendorCode);
}

async function syncProductCatalog() {
  try {
    // Шаг 1: Получение категорий
    console.log('Шаг 1: Получение категорий...');
    const categories = await sdk.products.getParentAll();
    console.log(`✓ Найдено родительских категорий: ${categories.data?.length ?? 0}\n`);

    // Шаг 2: Создание товара и ожидание nmID
    console.log('Шаг 2: Создание товара...');
    const barcodes = await sdk.products.createContentBarcode({ count: 1 });
    const upload = await sdk.products.createCardsUpload([{
      subjectID: SUBJECT_ID,
      variants: [{
        vendorCode: VENDOR_CODE,
        brand: 'TechBrand',
        title: 'Смартфон TechBrand Pro 15',
        description: 'Смартфон с экраном 6,5" и памятью 128 ГБ',
        dimensions: { length: 18, width: 10, height: 5, weightBrutto: 0.4 },
        characteristics: [{ id: 14177449, value: ['черный'] }],
        sizes: [{ price: 59999, skus: barcodes.data ?? [] }]
      }]
    }]);
    if (upload.error) throw new Error(`Загрузка карточки отклонена: ${upload.errorText}`);

    let card = await findCard(VENDOR_CODE);
    for (let i = 0; !card && i < 60; i++) {
      await sleep(30_000);
      card = await findCard(VENDOR_CODE);
    }
    if (!card?.nmID) throw new Error('Карточка ещё не создана - проверьте sdk.products.createErrorList()');
    const nmId = card.nmID;
    console.log(`✓ Товар создан: nmID ${nmId}\n`);

    // Шаг 3: Загрузка медиафайлов
    console.log('Шаг 3: Загрузка изображений товара...');
    const taskIds: string[] = [];
    for (const [index, imagePath] of IMAGES.entries()) {
      const formData = new FormData();
      formData.append(
        'uploadfile',
        new Blob([new Uint8Array(readFileSync(imagePath))], { type: 'image/jpeg' }),
        basename(imagePath)
      );
      const media = await sdk.products.createMediaFile(nmId, index + 1, formData);
      taskIds.push(media.data.taskId);
    }
    for (const taskId of taskIds) {
      for (let done = false; !done;) {
        await sleep(2_000);
        try {
          done = (await sdk.products.getMediaUploadStatus(taskId)).data.status === 'success';
        } catch (error) {
          if (!(error instanceof WBAPIError) || error.statusCode !== 404) throw error;
        }
      }
    }
    console.log(`✓ Загружено изображений: ${IMAGES.length}\n`);

    // Шаг 4: Обновление цены (⚠️ меняет реальную цену)
    console.log('Шаг 4: Обновление цен...');
    const priceTask = await sdk.products.createUploadTask([
      { nmID: nmId, price: 54999, discount: 15 }
    ]);
    console.log(`✓ Создана загрузка цен: uploadID ${priceTask.data?.id}\n`);

    console.log('🎉 Синхронизация каталога завершена!');
    console.log(`nmID: ${nmId}`);
    console.log('Проверьте загрузку цен через sdk.products.getHistoryTasks()');

  } catch (error) {
    console.error('❌ Ошибка синхронизации:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

// Запуск синхронизации
syncProductCatalog();
```

Если загрузка цены не удалась сразу после создания карточки, возможно, карточка ещё синхронизируется (до 30 минут). Повторите Шаг 4 позже.

### Запуск

```bash
# Установите API ключ
export WB_API_KEY='ваш_api_ключ'

# Запустите скрипт
npx tsx product-sync.ts
```

### Ожидаемый итоговый вывод

```
Шаг 1: Получение категорий...
✓ Найдено родительских категорий: 15

Шаг 2: Создание товара...
✓ Товар создан: nmID 123456789

Шаг 3: Загрузка изображений товара...
✓ Загружено изображений: 2

Шаг 4: Обновление цен...
✓ Создана загрузка цен: uploadID 146567

🎉 Синхронизация каталога завершена!
nmID: 123456789
Проверьте загрузку цен через sdk.products.getHistoryTasks()
```

---

## Лучшие практики обработки ошибок

SDK выбрасывает типизированные ошибки. Импортируйте их классы и проверяйте через `instanceof`.

### Ограничение частоты запросов

Операции с товарами имеют строгие лимиты:

```typescript
import { RateLimitError } from 'daytona-wildberries-typescript-sdk';

try {
  await sdk.products.createCardsUpload(cards);
} catch (error) {
  if (error instanceof RateLimitError) {
    // SDK уже повторял запрос; сюда попадаем, только когда попытки исчерпаны
    console.log(`Превышен лимит. Повторите через ${error.retryAfter} мс`);
  }
}
```

### Ошибки валидации

Обработка ошибок валидации полей:

```typescript
import { ValidationError } from 'daytona-wildberries-typescript-sdk';

try {
  await sdk.products.createCardsUpload(cards);
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Ошибки валидации:', error.message);
    for (const [field, message] of Object.entries(error.fieldErrors ?? {})) {
      console.error(`  ${field}: ${message}`);
    }
    // Исправьте данные и повторите
  }
}
```

### Сетевые ошибки

Обработка временных сбоев:

```typescript
import { NetworkError } from 'daytona-wildberries-typescript-sdk';

try {
  await sdk.products.createCardsUpload(cards);
} catch (error) {
  if (error instanceof NetworkError) {
    console.error('Проблема с сетью:', error.message);
    // Запросы на чтение повторяются автоматически. Запросы на запись, например
    // загрузка карточек, после сетевого сбоя не повторяются, если не включён
    // retryConfig.retryWrites, поэтому проверьте список карточек перед повторной отправкой.
  }
}
```

---

## Устранение неполадок

### Распространенные проблемы

**Проблема: "Создание товара идёт медленно"**
- **Причина:** Создание карточки асинхронно, а лимит — 10 запросов в минуту
- **Решение:** Это нормально. Отправляйте до 100 карточек в одном запросе вместо одной карточки на запрос.

**Проблема: "Загрузка изображения не удаётся"**
- **Причина:** Размер, формат или разрешение файла
- **Решение:** Проверьте, что изображение соответствует требованиям (JPG/PNG/BMP/GIF/WebP, до 32 МБ, не менее 700x900 px)

**Проблема: "Отсутствуют обязательные характеристики"**
- **Причина:** Не выполнены требования предмета
- **Решение:** Посмотрите обязательные характеристики через `sdk.products.getObjectCharc(subjectId)`

**Проблема: "Карточки нет в списке карточек"**
- **Причина:** Wildberries ещё не создал карточку, или создание не удалось
- **Решение:** Подождите и повторите `sdk.products.getCardsList()`; ошибки смотрите в `sdk.products.createErrorList()`

**Проблема: "Цена не применилась"**
- **Причина:** В загрузке есть ошибки, карточка ещё синхронизируется, или цена попала в карантин
- **Решение:** Проверьте `sdk.products.getHistoryTasks()` и `sdk.products.getGoodsTask()`; товары в карантине можно получить через `sdk.products.getQuarantineGoods()`

---

## Следующие шаги

Поздравляем! Вы освоили синхронизацию каталога товаров. Продолжайте обучение:

1. **[Учебное руководство 2: Выполнение заказов](./order-fulfillment.md)** - Обработка заказов клиентов
2. **[Учебное руководство 3: Панель аналитики](./analytics-dashboard.md)** - Отслеживание эффективности товаров
3. **[Руководство по лучшим практикам](../../guides/best-practices.md)** - Паттерны для production
4. **[Справочник API](../../api/)** - Полная документация модуля товаров

---

## Ключевые выводы

✅ Предмет определяет, какие характеристики нужны карточке
✅ Создание карточки асинхронно: дождитесь `nmID`, ошибки смотрите в списке ошибок
✅ Загрузка медиафайлов тоже асинхронна: опрашивайте статус загрузки
✅ Цены меняются через задачи загрузки и влияют на реальные цены
✅ SDK автоматически соблюдает лимиты запросов
✅ Типизированные ошибки помогают правильно реагировать на каждый сбой

---

[← Назад к Началу работы](../index.md) | [Следующее руководство: Выполнение заказов →](./order-fulfillment.md) | [English Version](../../../getting-started/tutorials/product-catalog-sync.md)
