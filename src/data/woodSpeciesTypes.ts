export type WoodSpeciesCategory =
  | 'Хвойная'
  | 'Лиственная (твёрдая)'
  | 'Лиственная (мягкая)'
  | 'Лиственная (ценная)';

export interface WoodSpeciesRecord {
  id: string;
  name: string;
  category: WoodSpeciesCategory;
  illustration: string;
  shortDescription: string;
  detailedDescription: {
    properties: string;
    working: string;
    typicalProjects: string[];
    pros: string[];
    cons: string[];
    tips: string[];
  };
  applications: string[];
  similar: string;
  hardness: number;
  color: string;
  texture: string;
  textureProfile: {
    pattern: 'annual' | 'diffuse' | 'ringPorous' | 'waves' | 'figured';
    cut: 'tangential' | 'radial';
    layers: number;
    contrast: number;
    pores: number;
    rays: number;
    knots: number;
    resin: number;
    grainColor: string;
  };
}
