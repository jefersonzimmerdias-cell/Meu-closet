
export enum AppScreen {
  LOGIN = 'LOGIN',
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD'
}

export enum Gender {
  MALE = 'Masculino',
  FEMALE = 'Feminino',
  OTHER = 'Outro'
}

export enum FashionStyle {
  CASUAL = 'Casual',
  FORMAL = 'Formal',
  SPORTY = 'Esporte Fino',
  ALTERNATIVE = 'Alternativo',
  VINTAGE = 'Vintage',
  STREETWEAR = 'Streetwear',
  CHIC = 'Chique',
  INTIMATES = 'Moda Íntima / Praia'
}

export interface UserProfile {
  name: string;
  password?: string; // In a real app, never store plain text passwords
  age: number;
  gender: Gender;
  height: string; // e.g., "175cm"
  weight: string; // e.g., "70kg"
  style: FashionStyle;
  preferences?: string;
  isAdmin?: boolean;
}

export interface ShoppingItem {
  title: string;
  uri: string;
  source?: string;
}

export interface GeneratedImageResult {
  imageUrl: string;
  description?: string;
}
