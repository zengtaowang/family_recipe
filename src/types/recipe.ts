export type CategoryId = 'vegetables' | 'meat' | 'soup' | 'dessert' | 'staple' | 'other'

export interface Category {
  id: CategoryId
  name: string
  icon: string
}

export interface Ingredient {
  id: string
  name: string
  quantity: string
  unit: string
}

export interface RecipeStep {
  id: string
  instruction: string
  photoUrl?: string
}

export interface Recipe {
  id: string
  name: string
  categoryId: CategoryId
  description: string
  coverPhotoUrl: string
  coverPhotoId?: string
  cookingTime: number
  difficulty: '简单' | '中等' | '有挑战'
  servings: number
  tags: string[]
  favorite: boolean
  ingredients: Ingredient[]
  steps: RecipeStep[]
  createdBy: string
  createdAt: string
  updatedBy: string
  updatedAt: string
}
