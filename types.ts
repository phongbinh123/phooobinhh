export interface Ingredient {
  id: string;
  name: string;
  quantity: string;
  category?: string;
  addedAt: number;
  expiryDate?: string; // ISO Date string YYYY-MM-DD
  calories?: string;
  image?: string; // Base64 string of the image
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  prepTime: string;
  calories?: string;
  imagePrompt?: string; // For generating the image
}

export enum MessageRole {
  USER = 'user',
  MODEL = 'model'
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: number;
}

export enum AppView {
  INVENTORY = 'INVENTORY',
  RECIPES = 'RECIPES',
  ADD = 'ADD',
  CHAT = 'CHAT',
  SETTINGS = 'SETTINGS'
}

export interface GenerationState {
  isLoading: boolean;
  error: string | null;
}

export type AppTheme = 'frost' | 'midnight' | 'sunrise';

export interface CategoryDefinition {
  id: string;
  name: string;
  icon: string; // Lucide icon name or emoji
}

export interface UserSettings {
  expiryNotifications: boolean;
  theme: AppTheme;
  customCategories: CategoryDefinition[];
  uiScale: number; // 0.8 to 1.2
}

export interface User {
  name: string;
  email: string;
}

// Common props for views that need theming
export interface ThemeProps {
  theme: AppTheme;
}