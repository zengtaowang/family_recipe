import { useEffect, useState } from 'react'
import { AppShell } from './components/AppShell'
import { HomePage } from './pages/HomePage'
import { LibraryPage } from './pages/LibraryPage'
import { RecipeDetailPage } from './pages/RecipeDetailPage'
import { RecipeFormPage } from './pages/RecipeFormPage'
import { RoulettePage } from './pages/RoulettePage'
import { mockRecipeService } from './services/recipeService'
import type { RecipeService } from './services/recipeService'
import { GoogleRecipeService } from './services/googleRecipeService'
import { isGoogleConfigured, signInWithGoogle } from './services/googleAuth'
import { DriveAccessTokenProvider } from './components/DriveImage'
import type { CategoryId, Recipe } from './types/recipe'

function useHashPath() {
  const [path, setPath] = useState(() => window.location.hash.slice(1) || '/')
  useEffect(() => { const update = () => setPath(window.location.hash.slice(1) || '/'); window.addEventListener('hashchange', update); return () => window.removeEventListener('hashchange', update) }, [])
  return path
}

export default function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [service, setService] = useState<RecipeService | null>(isGoogleConfigured ? null : mockRecipeService)
  const [accountEmail, setAccountEmail] = useState<string>()
  const [driveAccessToken, setDriveAccessToken] = useState<string>()
  const [cloudError, setCloudError] = useState('')
  const path = useHashPath()
  useEffect(() => { if (!service) return; void service.list().then(setRecipes).catch((error: Error) => setCloudError(error.message)) }, [service])
  const refresh = () => { if (!service) return; void service.list().then((items) => setRecipes([...items])).catch((error: Error) => setCloudError(error.message)) }
  const saveRecipe = (recipe: Recipe) => { if (!service) return setCloudError('请先连接 Google 云端，再保存菜谱。'); void service.save(recipe).then(refresh).catch((error: Error) => { setCloudError(error.message); window.alert(error.message) }) }
  const toggleFavorite = (id: string) => { if (!service) return; void service.toggleFavorite(id).then(refresh).catch((error: Error) => setCloudError(error.message)) }
  const deleteRecipe = (id: string) => { if (!service) return; void service.remove(id).then(() => { refresh(); window.location.hash = '#/recipes' }).catch((error: Error) => setCloudError(error.message)) }
  const connectGoogle = () => { if (!isGoogleConfigured) return setCloudError('缺少 Google 配置。请检查 .env.local。'); void signInWithGoogle().then((session) => { setAccountEmail(session.email); setDriveAccessToken(session.accessToken); setService(new GoogleRecipeService(session.accessToken)); setCloudError('') }).catch((error: Error) => setCloudError(error.message)) }
  let page
  if (isGoogleConfigured && !service) page = <section className="connect-prompt"><span>☁</span><p className="eyebrow">你的家庭菜谱在 Google Drive</p><h1>先连接云端菜谱</h1><p>登录后就会从你的 Google 表格加载菜谱。每次重新打开应用时，需要重新连接 Google。</p><button className="primary-button" onClick={connectGoogle}>连接 Google 云端 →</button></section>
  else if (path === '/') page = <HomePage recipes={recipes} />
  else if (path === '/recipes') page = <LibraryPage recipes={recipes} onToggleFavorite={toggleFavorite} />
  else if (path === '/recipes/new') page = <RecipeFormPage onSave={saveRecipe} />
  else if (path === '/favorites') page = <LibraryPage recipes={recipes} favoritesOnly onToggleFavorite={toggleFavorite} />
  else if (path === '/roulette') page = <RoulettePage recipes={recipes} />
  else if (path.startsWith('/category/')) page = <LibraryPage recipes={recipes} categoryId={path.split('/')[2] as CategoryId} onToggleFavorite={toggleFavorite} />
  else if (path.match(/^\/recipe\/[^/]+\/edit$/)) page = <RecipeFormPage recipe={recipes.find((recipe) => recipe.id === path.split('/')[2])} onSave={saveRecipe} />
  else if (path.startsWith('/recipe/')) page = <RecipeDetailPage recipe={recipes.find((recipe) => recipe.id === path.split('/')[2])} onToggleFavorite={toggleFavorite} onDelete={deleteRecipe} />
  else page = <LibraryPage recipes={recipes} onToggleFavorite={toggleFavorite} />
  return <DriveAccessTokenProvider value={driveAccessToken}><AppShell accountEmail={accountEmail} onConnect={connectGoogle}>{cloudError && <p className="cloud-error" role="alert">{cloudError}</p>}{page}</AppShell></DriveAccessTokenProvider>
}
