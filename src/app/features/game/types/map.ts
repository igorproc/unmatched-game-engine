enum EMeshType {
  MAP,
  GENERAL_OBJECT,
  DECORATION,
  CELL,
  HERO,
}

export interface IMeshUserData {
  type: keyof typeof EMeshType;
  id: number;
  key?: string;
}

export interface IHeroUserData extends IMeshUserData {
  attach: { cellId: number };
}
