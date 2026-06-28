enum EAbilityCardType {
  ATTACK,
  DEFENSE,
  VERSATILE,
  SCHEME,
}

export interface IAbilityCard {
  id: number;
  title: string;
  type: keyof typeof EAbilityCardType;
  value: number;
  boost: number;
  text: string;
}

export interface IDeckDefinition {
  card: IAbilityCard;
  count: number;
}

export enum EHeroKeys {
  MEDUSA = 'medusa-h',
}
