import type { Ingredient, Recipe, RecipeStep } from '../types/recipe'
import type { RecipeService } from './recipeService'

const spreadsheetId = import.meta.env.VITE_GOOGLE_SHEETS_ID as string | undefined
const recipeHeaders = ['recipe_id', 'name', 'category_id', 'description', 'cover_photo_id', 'cover_photo_url', 'cooking_time', 'difficulty', 'servings', 'tags', 'favorite', 'created_by', 'created_at', 'updated_by', 'updated_at', 'is_deleted']
const ingredientHeaders = ['ingredient_id', 'recipe_id', 'name', 'quantity', 'unit', 'sort_order']
const stepHeaders = ['step_id', 'recipe_id', 'step_number', 'instruction', 'photo_id']

const text = (value: unknown) => String(value ?? '')
const truthy = (value: unknown) => text(value).toLowerCase() === 'true'

export class GoogleRecipeService implements RecipeService {
  constructor(private readonly accessToken: string) {}

  private async request(path: string, init?: RequestInit) {
    if (!spreadsheetId) throw new Error('缺少 Google Sheets ID。请检查 .env.local。')
    const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}${path}`, { ...init, headers: { Authorization: `Bearer ${this.accessToken}`, 'Content-Type': 'application/json', ...init?.headers } })
    if (response.ok) return response
    const error = await response.json().catch(() => undefined) as { error?: { message?: string } } | undefined
    throw new Error(error?.error?.message ?? '无法读取家庭菜谱表格。请确认当前 Google 账户拥有编辑权限。')
  }

  private async values(range: string) {
    const response = await this.request(`/values/${encodeURIComponent(range)}`)
    return ((await response.json()) as { values?: string[][] }).values ?? []
  }

  private async write(range: string, values: string[][]) {
    await this.request(`/values/${encodeURIComponent(range)}?valueInputOption=RAW`, { method: 'PUT', body: JSON.stringify({ values }) })
  }

  private async ensureSheet(name: string, headers: string[]) {
    const rows = await this.values(`${name}!A1:Z1`)
    if (!rows.length) await this.write(`${name}!A1`, [headers])
  }

  private async ensureSchema() {
    await Promise.all([this.ensureSheet('Recipes', recipeHeaders), this.ensureSheet('Ingredients', ingredientHeaders), this.ensureSheet('Steps', stepHeaders)])
  }

  private async readTable(name: string) {
    const [headers, ...rows] = await this.values(`${name}!A1:Z10000`)
    return rows.map((row, rowIndex) => ({ rowNumber: rowIndex + 2, values: Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ''])) }))
  }

  async list(): Promise<Recipe[]> {
    await this.ensureSchema()
    const [recipeRows, ingredientRows, stepRows] = await Promise.all([this.readTable('Recipes'), this.readTable('Ingredients'), this.readTable('Steps')])
    return recipeRows.filter(({ values }) => !truthy(values.is_deleted)).map(({ values }) => {
      const id = text(values.recipe_id)
      const ingredients: Ingredient[] = ingredientRows.filter((row) => row.values.recipe_id === id).sort((a, b) => Number(a.values.sort_order) - Number(b.values.sort_order)).map(({ values }) => ({ id: text(values.ingredient_id), name: text(values.name), quantity: text(values.quantity), unit: text(values.unit) }))
      const steps: RecipeStep[] = stepRows.filter((row) => row.values.recipe_id === id).sort((a, b) => Number(a.values.step_number) - Number(b.values.step_number)).map(({ values }) => ({ id: text(values.step_id), instruction: text(values.instruction) }))
      return { id, name: text(values.name), categoryId: text(values.category_id) as Recipe['categoryId'], description: text(values.description), coverPhotoId: text(values.cover_photo_id), coverPhotoUrl: text(values.cover_photo_url), cookingTime: Number(values.cooking_time) || 0, difficulty: text(values.difficulty) as Recipe['difficulty'], servings: Number(values.servings) || 0, tags: text(values.tags).split('|').filter(Boolean), favorite: truthy(values.favorite), ingredients, steps, createdBy: text(values.created_by), createdAt: text(values.created_at), updatedBy: text(values.updated_by), updatedAt: text(values.updated_at) }
    })
  }

  async getById(id: string) { return (await this.list()).find((recipe) => recipe.id === id) }

  async save(recipe: Recipe) {
    await this.ensureSchema()
    const now = new Date().toISOString()
    const records = await this.readTable('Recipes')
    const existing = records.find((record) => record.values.recipe_id === recipe.id)
    if (existing && existing.values.updated_at !== recipe.updatedAt) throw new Error('这道菜已经被其他人更新。请刷新后检查最新内容，再保存。')
    const saved = { ...recipe, updatedAt: now }
    const row = [saved.id, saved.name, saved.categoryId, saved.description, saved.coverPhotoId ?? '', saved.coverPhotoUrl, String(saved.cookingTime), saved.difficulty, String(saved.servings), saved.tags.join('|'), String(saved.favorite), saved.createdBy, saved.createdAt, saved.updatedBy, saved.updatedAt, 'false']
    if (existing) await this.write(`Recipes!A${existing.rowNumber}:P${existing.rowNumber}`, [row])
    else await this.request(`/values/${encodeURIComponent('Recipes!A:P')}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, { method: 'POST', body: JSON.stringify({ values: [row] }) })
    await this.replaceChildren('Ingredients', ingredientHeaders, saved.id, saved.ingredients.map((ingredient, index) => [ingredient.id, saved.id, ingredient.name, ingredient.quantity, ingredient.unit, String(index)]))
    await this.replaceChildren('Steps', stepHeaders, saved.id, saved.steps.map((step, index) => [step.id, saved.id, String(index + 1), step.instruction, '']))
    return saved
  }

  private async replaceChildren(sheet: string, headers: string[], recipeId: string, rows: string[][]) {
    const current = await this.readTable(sheet)
    const keep = current.filter((record) => record.values.recipe_id !== recipeId).map((record) => headers.map((header) => record.values[header]))
    await this.write(`${sheet}!A2:Z10000`, [])
    if (keep.length || rows.length) await this.write(`${sheet}!A2`, [...keep, ...rows])
  }

  async remove(id: string) {
    const records = await this.readTable('Recipes')
    const record = records.find((item) => item.values.recipe_id === id)
    if (!record) return
    await this.write(`Recipes!P${record.rowNumber}`, [['true']])
  }

  async toggleFavorite(id: string) {
    const recipe = await this.getById(id)
    if (!recipe) return undefined
    return this.save({ ...recipe, favorite: !recipe.favorite })
  }
}
