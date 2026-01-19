enum EAssetType {
  DECORATION,
  GENERAL,
  HERO,
}

export interface IGetMapAsset {
  type: keyof typeof EAssetType,
  key: string,
  path: string,
  scale?: Partial<IAxisPositions>
}

export type TGetMapHero = IGetMapAsset & {
  attach: { cellId: number },
  texture?: { id: number },
  position?: {
    cell: Partial<IAxisPositions>,
    node: Partial<IAxisPositions>,
  },
}

enum ETextureType {
  BACKGROUND
}

type TGetMapTexture = IGetMapAsset & { type: keyof typeof ETextureType }

export interface IAxisPositions {
  x: number
  y?: number
  z: number
}

export interface IGetMapCellData {
  id: number
  position: IAxisPositions
  colors: string[]
  neighbors: number[]
}

interface IGetMapMeta {
  map: { width: number, height: number, thickness: number }
}

export interface IGetMapData {
  meta: IGetMapMeta
  assets: IGetMapAsset[]
  heroes: TGetMapHero[]
  textures: TGetMapTexture[]
  cells: IGetMapCellData[]
}

// ----------------USER API----------------
interface IPlayerHero {
  key: string
}

interface IPlayer {
  id: string
  nickname: string
  hero: IPlayerHero
}

export interface IGetPlayersData {
  players: IPlayer[]
}
