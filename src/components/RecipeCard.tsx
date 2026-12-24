import { categoryById } from '../data/categories'
import type { Recipe } from '../types/recipe'
import { DriveImage } from './DriveImage'

export function RecipeCard({ recipe, onToggleFavorite }: { recipe: Recipe; onToggleFavorite?: (id: string) => void }) {
  const category = categoryById(recipe.categoryId)
  return <article className="recipe-card">
    <a href={`#/recipe/${recipe.id}`}><div className="card-image"><DriveImage fileId={recipe.coverPhotoId} src={recipe.coverPhotoUrl} alt={`${recipe.name} 成品`} /><span className="time-pill">◷ {recipe.cookingTime} 分钟</span></div>
    <div className="card-copy"><div className="card-meta"><span>{category?.icon} {category?.name}</span><span className="difficulty">{recipe.difficulty}</span></div><h3>{recipe.name}</h3><p>{recipe.description}</p></div></a>
    <button className={`heart ${recipe.favorite ? 'is-favorite' : ''}`} type="button" aria-label={recipe.favorite ? '取消收藏' : '加入收藏'} onClick={() => onToggleFavorite?.(recipe.id)}>♥</button>
  </article>
}
