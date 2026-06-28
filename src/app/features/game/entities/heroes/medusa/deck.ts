import { BaseDeck } from '@feature/game/entities/heroes/base/base-deck';
// Types
import type { IDeckDefinition } from '@feature/game/shared/types';

export const MEDUSA_DECK_DEFINITION: IDeckDefinition[] = [
  // Уникальные Медузы
  {
    count: 3,
    card: {
      id: 1240,
      title: 'Взгляд Горгоны',
      type: 'ATTACK',
      value: 5,
      boost: 3,
      text: 'Если вы победили в бою, нанесите 8 урона...',
    },
  },
  {
    count: 3,
    card: {
      id: 1239,
      title: 'Выстрел в упор',
      type: 'ATTACK',
      value: 4,
      boost: 3,
      text: 'ВО ВРЕМЯ БОЯ: Значение становится 6, если вы рядом.',
    },
  },
  {
    count: 3,
    card: {
      id: 1238,
      title: 'Второе пришествие',
      type: 'SCHEME',
      value: 0,
      boost: 2,
      text: 'Верните 2 поверженных Гарпий.',
    },
  },
  {
    count: 3,
    card: {
      id: 1237,
      title: 'Змеиные волосы',
      type: 'ATTACK',
      value: 3,
      boost: 2,
      text: 'ПОСЛЕ БОЯ: Нанесите 1 или 2 урона.',
    },
  },

  // Уникальные Гарпий
  {
    count: 3,
    card: {
      id: 1236,
      title: 'Гончие Гиркании',
      type: 'ATTACK',
      value: 4,
      boost: 3,
      text: 'ПОСЛЕ БОЯ: Переместите Гарпий на 3 клетки.',
    },
  },

  // Общие (Универсальные)
  {
    count: 3,
    card: {
      id: 1235,
      title: 'Уловка',
      type: 'VERSATILE',
      value: 2,
      boost: 2,
      text: 'НЕМЕДЛЕННО: Отмените все эффекты противника.',
    },
  },
  {
    count: 3,
    card: {
      id: 1234,
      title: 'Перегруппировка',
      type: 'VERSATILE',
      value: 1,
      boost: 2,
      text: 'ПОСЛЕ БОЯ: Возьмите 1 карту. Если победили — 2.',
    },
  },
  {
    count: 2,
    card: {
      id: 1233,
      title: 'Рывок',
      type: 'VERSATILE',
      value: 3,
      boost: 2,
      text: 'ПОСЛЕ БОЯ: Переместитесь на 4 клетки.',
    },
  },
  {
    count: 2,
    card: {
      id: 1232,
      title: 'Стычка',
      type: 'VERSATILE',
      value: 4,
      boost: 1,
      text: 'ПОСЛЕ БОЯ: Если победили, переместите бойца на 2 клетки.',
    },
  },

  // Оборона и Схемы
  {
    count: 3,
    card: {
      id: 1231,
      title: 'Внезапное зрение',
      type: 'SCHEME',
      value: 0,
      boost: 1,
      text: 'Противник сбрасывает карту. Возьмите карту.',
    },
  },
  {
    count: 2,
    card: {
      id: 123,
      title: 'Ложная цель',
      type: 'DEFENSE',
      value: 4,
      boost: 2,
      text: 'ПОСЛЕ БОЯ: Переместите Медузу на 3 клетки.',
    },
  },
];

export class MedusaDeck extends BaseDeck {
  constructor() {
    super(MEDUSA_DECK_DEFINITION);
  }
}
