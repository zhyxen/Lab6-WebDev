# Словник моделі та правила валідації — Психологічна студія «USVIDOM»

## 1. Сутність «Послуга / Фахівець каталогу» (`CatalogItem`)

| Поле (`name`) | Тип даних | Вбудовані обмеження HTML | Власні правила валідації (`js/validators.js`) |
| :--- | :--- | :--- | :--- |
| `id` | `string` | `required` (у формі редагування — `readonly` / `hidden`) | Заповнюється автоматично (`crypto.randomUUID()` при створенні або з параметра `id` при редагуванні) |
| `title` | `string` | `type="text"`, `required`, `minlength="3"`, `maxlength="120"` | Не порожнє після `trim()` і `>= 3` символів; унікальне в каталозі з урахуванням `normalize()` (поточна позиція `currentId` не вважається дублікатом) |
| `category` | `string` | `required` (радіокнопки або `<select>`) | Обов'язковий вибір одного з допустимих напрямів (`cbt`, `body`, `art`, `family`, `group`) |
| `formatBadge` | `string` | `type="text"`, `required`, `maxlength="60"` | Не порожнє після `trim()`; залежність від поля `location`: якщо вказано «У студії» / очний формат, поле `location` має містити адресу/локацію студії |
| `price` | `number` | `type="number"`, `required`, `min="100"`, `max="20000"`, `step="50"` | Число в межах `100..20000` (у формі редагування також перевіряється коректність числа) |
| `inStock` | `boolean` | `<input type="checkbox" name="inStock">` | Булеве значення (`formData.has('inStock')`); при редагуванні узгоджується з наявністю відкритих вікон |
| `addedAt` | `string` (`YYYY-MM-DD`) | `type="date"`, `required` | Дата не може бути в майбутньому (`value <= context.today`, де `today` передається в контексті) |
| `code` | `string` | `type="text"`, `pattern="^[A-Z]{2,4}-\\d{2,4}$"`, `maxlength="12"` | Перевірка формату коду послуги/програми (наприклад, `PSY-101` або `CBT-012`) |
| `summary` | `string` | `type="text"`, `required`, `minlength="10"`, `maxlength="240"` | Довжина після `trim()` не менше 10 символів |
| `description` | `string` | `<textarea>`, `required`, `minlength="15"`, `maxlength="1000"` | Довжина після `trim()` не менше 15 символів |
| `location` | `string \| null` | `type="text"`, `maxlength="120"` | Залежність від `formatBadge`: якщо `formatBadge` містить «студі», локація обов'язкова; якщо порожнє необов'язкове поле — нормалізується до `null` |

## 2. Сутність «Відгук відвідувача» (`VisitorFeedback`)

| Поле (`name`) | Тип даних | Вбудовані обмеження HTML | Власні правила валідації (`js/validators.js`) |
| :--- | :--- | :--- | :--- |
| `authorName` | `string` | `type="text"`, `required`, `minlength="2"`, `maxlength="80"` | Не порожнє після `trim()` і `>= 2` символів |
| `email` | `string` | `type="email"`, `required` | Обов'язкове поле та коректний формат електронної пошти |
| `phone` | `string \| null` | `type="tel"`, `pattern="^\\+?380\\d{9}$"` | Необов'язкове: перевіряється лише тоді, коли заповнене (`trim() !== ''`); порожнє перетворюється на `null` |
| `rating` | `number` | `<input type="radio" name="rating" value="1..5" required>` | Обов'язковий вибір оцінки від 1 до 5 у групі перемикачів |
| `comment` | `string` | `<textarea>`, `required`, `minlength="10"`, `maxlength="800"` | Довжина після `trim()` не менше 10 символів (рядок із самих пробілів не проходить) |
| `consent` | `boolean` | `<input type="checkbox" name="consent" required>` | Обов'язкова згода на обробку даних та правила публікації відгуків |