enum EAssetType {
  DECORATION,
  GENERAL,
  HERO,
}

export interface IGetMapAsset {
  type: keyof typeof EAssetType
  key: string
  path: string
}

export type TGetMapHero = IGetMapAsset & {
  attach: { cellId: number },
  texture?: { id: number },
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
