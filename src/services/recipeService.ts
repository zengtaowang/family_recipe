import type { Recipe } from '../types/recipe'

/** UI-facing repository contract. Phase 3 replaces the mock adapter, not consumers. */
export interface RecipeService {
  list(): Promise<Recipe[]>
  getById(id: string): Promise<Recipe | undefined>
  save(recipe: Recipe): Promise<Recipe>
  remove(id: string): Promise<void>
  toggleFavorite(id: string): Promise<Recipe | undefined>
}

const recipes: Recipe[] = [
  { id: 'braised-pork', name: '家常红烧肉', categoryId: 'meat', description: '慢火收汁，甜咸平衡的一道家常硬菜。', coverPhotoUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=80', cookingTime: 70, difficulty: '中等', servings: 3, tags: ['家常菜', '宴客'], favorite: true, ingredients: [{ id: 'pork', name: '五花肉', quantity: '500', unit: '克' }, { id: 'sugar', name: '冰糖', quantity: '20', unit: '克' }], steps: [{ id: '1', instruction: '五花肉切块，冷水下锅焯去浮沫。' }, { id: '2', instruction: '炒糖色后加入肉块翻炒，调味并小火焖煮。' }, { id: '3', instruction: '大火收汁，撒上葱花即可。' }], createdBy: '家庭成员', createdAt: '2026-12-03T10:00:00Z', updatedBy: '家庭成员', updatedAt: '2026-12-12T10:00:00Z' },
  { id: 'tomato-eggs', name: '番茄炒蛋', categoryId: 'vegetables', description: '酸甜开胃，十分钟就能上桌。', coverPhotoUrl: 'https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?auto=format&fit=crop&w=900&q=80', cookingTime: 12, difficulty: '简单', servings: 2, tags: ['快手菜', '家常菜'], favorite: true, ingredients: [{ id: 'egg', name: '鸡蛋', quantity: '3', unit: '个' }, { id: 'tomato', name: '番茄', quantity: '2', unit: '个' }], steps: [{ id: '1', instruction: '鸡蛋打散，炒至刚刚凝固后盛出。' }, { id: '2', instruction: '番茄炒出汁水，回锅鸡蛋快速翻匀。' }], createdBy: '家庭成员', createdAt: '2026-12-08T10:00:00Z', updatedBy: '家庭成员', updatedAt: '2026-12-08T10:00:00Z' },
  { id: 'corn-soup', name: '玉米排骨汤', categoryId: 'soup', description: '清甜暖胃，适合周末慢慢煲。', coverPhotoUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80', cookingTime: 90, difficulty: '简单', servings: 4, tags: ['暖胃', '周末'], favorite: false, ingredients: [{ id: 'ribs', name: '排骨', quantity: '400', unit: '克' }, { id: 'corn', name: '甜玉米', quantity: '1', unit: '根' }], steps: [{ id: '1', instruction: '排骨焯水，洗净备用。' }, { id: '2', instruction: '全部食材加水煲约一小时，出锅前调味。' }], createdBy: '家庭成员', createdAt: '2026-11-29T10:00:00Z', updatedBy: '家庭成员', updatedAt: '2026-11-29T10:00:00Z' },
  { id: 'scallion-noodles', name: '葱油拌面', categoryId: 'staple', description: '香气浓郁的快速晚餐。', coverPhotoUrl: 'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=900&q=80', cookingTime: 20, difficulty: '简单', servings: 2, tags: ['快手菜', '早餐'], favorite: false, ingredients: [{ id: 'noodles', name: '面条', quantity: '250', unit: '克' }, { id: 'scallion', name: '小葱', quantity: '1', unit: '把' }], steps: [{ id: '1', instruction: '小葱用小火煎至焦香，调入生抽和糖。' }, { id: '2', instruction: '面条煮熟，拌入葱油酱汁。' }], createdBy: '家庭成员', createdAt: '2026-12-10T10:00:00Z', updatedBy: '家庭成员', updatedAt: '2026-12-10T10:00:00Z' },
]

export const mockRecipeService: RecipeService = {
  list: async () => recipes,
  getById: async (id) => recipes.find((recipe) => recipe.id === id),
  save: async (recipe) => {
    const index = recipes.findIndex((item) => item.id === recipe.id)
    if (index === -1) recipes.unshift(recipe)
    else recipes[index] = recipe
    return recipe
  },
  remove: async (id) => {
    const index = recipes.findIndex((recipe) => recipe.id === id)
    if (index !== -1) recipes.splice(index, 1)
  },
  toggleFavorite: async (id) => {
    const recipe = recipes.find((item) => item.id === id)
    if (!recipe) return undefined
    recipe.favorite = !recipe.favorite
    recipe.updatedAt = new Date().toISOString()
    return recipe
  },
}
