import type { Category } from '../types/recipe'

export const categories: Category[] = [
  { id: 'vegetables', name: '素菜', icon: '🥬' },
  { id: 'meat', name: '荤菜', icon: '🍖' },
  { id: 'soup', name: '汤类', icon: '🥣' },
  { id: 'dessert', name: '甜品', icon: '🍰' },
  { id: 'staple', name: '主食', icon: '🍚' },
  { id: 'other', name: '其他', icon: '🍽️' },
]

export const categoryById = (id: string) => categories.find((category) => category.id === id)
