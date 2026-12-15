import { categories } from '../data/categories'
import { RecipeCard } from '../components/RecipeCard'
import type { Recipe } from '../types/recipe'

export function HomePage({ recipes }: { recipes: Recipe[] }) {
  const recent = [...recipes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3)
  const favorites = recipes.filter((recipe) => recipe.favorite)
  return <>
    <section className="hero"><div><p className="eyebrow">一家人的日常餐桌</p><h1>今天，<i>好好吃饭</i>吧。</h1><p className="hero-copy">把喜欢的味道、熟悉的做法，都留在这里。</p><a className="primary-button" href="#/recipes">浏览全部菜谱 <span>→</span></a></div><div className="hero-art" aria-hidden="true"><div className="plate">🥢<span>🍚</span></div><span className="leaf leaf-one">❋</span><span className="leaf leaf-two">❋</span></div></section>
    <section className="dashboard-stats"><div><strong>{recipes.length}</strong><span>道家庭菜谱</span></div><div><strong>{favorites.length}</strong><span>道特别收藏</span></div><a href="#/roulette"><span className="roulette-dot">✦</span><span><strong>不知道吃什么？</strong><small>转动今日菜单</small></span><b>→</b></a></section>
    <section><div className="section-heading"><div><p className="eyebrow">分类浏览</p><h2>按心情找菜</h2></div></div><div className="category-grid">{categories.map((category) => <a href={`#/category/${category.id}`} className="category-tile" key={category.id}><span>{category.icon}</span><div><strong>{category.name}</strong><small>{recipes.filter((recipe) => recipe.categoryId === category.id).length} 道菜</small></div><b>→</b></a>)}</div></section>
    <section><div className="section-heading"><div><p className="eyebrow">刚刚加入</p><h2>最近做过的菜</h2></div><a className="text-link" href="#/recipes">查看全部 →</a></div><div className="recipe-grid">{recent.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}</div></section>
  </>
}
