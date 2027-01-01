import type { PracticeItem } from './types/practice-item.js';

export const CATALOG_ITEMS: readonly PracticeItem[] = [
  {
    id: 'p1',
    code: 'PSY-101',
    title: 'Наталія Порошинська — КПТ та системна терапія',
    category: 'cbt',
    categoryLabel: 'КПТ',
    formatBadge: 'У студії',
    location: 'м. Буча, простір «USVIDOM», кабінет 2',
    price: 1500,
    addedAt: '2026-12-01',
    inStock: true,
    summary:
      'Індивідуальна когнітивно-поведінкова сесія для роботи з тривожністю та вигоранням.',
    description:
      'Структурована робота з автоматичними думками, емоційним виснаженням і відновленням внутрішніх опор.',
    fullDescription:
      'Індивідуальна когнітивно-поведінкова та системна сесія з Наталією Порошинською. Допомагає опрацювати підвищену тривожність, емоційне вигорання, повторювані життєві сценарії та відновити внутрішні опори в безпечному просторі студії «USVIDOM».',
    imageSrc: 'images/nataliia_poroshynska.jpg',
    imageAlt: 'Наталія Порошинська — спеціалістка психологічної студії USVIDOM',
    options: [
      { durationMinutes: 50, price: 1500, formatLabel: 'Індивідуальна сесія' },
      { durationMinutes: 80, price: 2200, formatLabel: 'Розширена сесія' },
    ],
    formats: [
      {
        name: 'Індивідуальна КПТ-сесія',
        duration: '50 хв',
        price: 1500,
        location: 'м. Буча, простір «USVIDOM», кабінет 2',
      },
      {
        name: 'Розширена системна консультація',
        duration: '80 хв',
        price: 2200,
        location: 'м. Буча, простір «USVIDOM», кабінет 2',
      },
    ],
  },
  {
    id: 'p2',
    code: 'BODY-202',
    title: 'Владислава — Тілесно-орієнтована практика',
    category: 'body',
    categoryLabel: 'Тілесні практики',
    formatBadge: 'У студії',
    location: 'м. Буча, простір «USVIDOM», зала тілесних практик',
    price: 1200,
    addedAt: '2026-12-03',
    inStock: true,
    summary: 'М’які тілесні практики для зняття напруги та заземлення.',
    description:
      'Дихальні вправи, робота з тілесними затисками та відновлення контакту з власним тілом.',
    fullDescription:
      'Тілесно-орієнтована сесія з Владиславою спрямована на м’яке зняття хронічної м’язової та емоційної напруги, відновлення глибинного дихання та відчуття заземлення.',
    imageSrc: 'images/vladislava.jpg',
    imageAlt: 'Владислава — ведуча тілесних практик у студії USVIDOM',
    options: [
      {
        durationMinutes: 60,
        price: 1200,
        formatLabel: 'Індивідуальна практика',
      },
    ],
    formats: [
      {
        name: 'Індивідуальна тілесна практика',
        duration: '60 хв',
        price: 1200,
        location: 'м. Буча, простір «USVIDOM», зала тілесних практик',
      },
    ],
  },
  {
    id: 'p3',
    code: 'ART-301',
    title: 'Юлія Мудра — Арт-терапія ресурсних станів',
    category: 'art',
    categoryLabel: 'Арт-терапія',
    formatBadge: 'Онлайн',
    location: null,
    price: 1100,
    addedAt: '2026-12-06',
    inStock: true,
    summary:
      'Творча робота з образами та метафорами для м’якого проживання емоцій.',
    description:
      'Онлайн-зустріч із використанням арт-технік без вимоги художніх навичок.',
    fullDescription:
      'Арт-терапевтична онлайн-сесія з Юлією Мудрою дозволяє екологічно дослідити власні почуття через колір, образ та метафору без жодних вимог до навичок малювання.',
    imageSrc: 'images/yuliia_mudra.jpg',
    imageAlt: 'Юлія Мудра — арт-терапевтка студії USVIDOM',
    options: [
      { durationMinutes: 60, price: 1100, formatLabel: 'Онлайн-сесія' },
    ],
    formats: [
      {
        name: 'Індивідуальна арт-сесія онлайн',
        duration: '60 хв',
        price: 1100,
        location: 'Онлайн (Zoom / Google Meet)',
      },
    ],
  },
  {
    id: 'p4',
    code: 'FAM-401',
    title: 'Світлана Виноградова — Сімейне консультування',
    category: 'family',
    categoryLabel: 'Сімейне консультування',
    formatBadge: 'У студії',
    location: 'м. Буча, простір «USVIDOM», кабінет 1',
    price: 2000,
    addedAt: '2026-12-08',
    inStock: false,
    availabilityNote: 'Найближчий запис відкриється з наступного тижня',
    summary:
      'Підтримка пар та сімей у пошуку конструктивного діалогу й кордонів.',
    description:
      'Спільна робота над комунікацією, довірою та розподілом ролей у парі або родині.',
    fullDescription:
      'Парна або сімейна сесія зі Світланою Виноградовою для налагодження взаєморозуміння, екологічного вирішення конфліктів та побудови здорових сімейних кордонів.',
    imageSrc: 'images/svitlana_vinohradova.jpg',
    imageAlt: 'Світлана Виноградова — сімейна психологиня студії USVIDOM',
    options: [
      { durationMinutes: 75, price: 2000, formatLabel: 'Парна/сімейна сесія' },
    ],
    formats: [
      {
        name: 'Парна / сімейна консультація',
        duration: '75 хв',
        price: 2000,
        location: 'м. Буча, простір «USVIDOM», кабінет 1',
      },
    ],
  },
];

export const practiceItems = CATALOG_ITEMS;
