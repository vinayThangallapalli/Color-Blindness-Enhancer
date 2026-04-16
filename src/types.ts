export type DeficiencyType = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'hybrid' | 'none';

export interface IshiharaPlate {
  id: number;
  imageUrl: string;
  correctAnswer: string;
  type: 'protan' | 'deutan' | 'tritan' | 'control';
}
