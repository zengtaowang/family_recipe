import { useMemo, useState } from 'react'
import { categories, categoryById } from '../data/categories'
import { RecipeCard } from '../components/RecipeCard'
import type { CategoryId, Recipe } from '../types/recipe'

export function LibraryPage({ recipes, categoryId, favoritesOnly = false, onToggleFavorite }: { recipes: Recipe[]; categoryId?: CategoryId; favoritesOnly?: boolean; onToggleFavorite?: (id: string) => void }) {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>(categoryId ?? 'all')
  const shown = useMemo(() => recipes.filter((recipe) => (selectedCategory === 'all' || recipe.categoryId === selectedCategory) && (!favoritesOnly || recipe.favorite) && `${recipe.name}${recipe.tags.join('')}`.toLowerCase().includes(search.toLowerCase())), [recipes, selectedCategory, search, favoritesOnly])
  const title = favoritesOnly ? '我的收藏' : categoryId ? categoryById(categoryId)?.name ?? '菜谱' : '全部菜谱'
  return <section className="library-page"><div className="page-heading"><div><p className="eyebrow">{favoritesOnly ? '常做常新' : 'Family Kitchen 菜谱簿'}</p><h1>{title}</h1><p>{shown.length} 道菜，慢慢挑。</p></div><a className="add-button" href="#/recipes/new">＋ 添加菜谱</a></div>
    <div className="filters"><label className="search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索菜名或标签" /></label><div className="filter-pills"><button onClick={() => setSelectedCategory('all')} className={selectedCategory === 'all' ? 'selected' : ''}>全部</button>{categories.map((category) => <button onClick={() => setSelectedCategory(category.id)} className={selectedCategory === category.id ? 'selected' : ''} key={category.id}>{category.name}</button>)}</div></div>
    {shown.length ? <div className="recipe-grid library-grid">{shown.map((recipe) => <RecipeCard recipe={recipe} key={recipe.id} onToggleFavorite={onToggleFavorite} />)}</div> : <div className="empty-state"><span>🍽️</span><h2>还没有找到这道菜</h2><p>换一个关键词，或浏览其他分类。</p></div>}</section>
}
