import { useEffect, useState } from 'react'
import { categories } from '../data/categories'
import type { Ingredient, Recipe, RecipeStep } from '../types/recipe'
import { loadGoogleIdentityServices, requestDriveAccess } from '../services/googleAuth'
import { uploadRecipePhoto } from '../services/googleDrive'
import { DriveImage, useDriveAccessToken } from '../components/DriveImage'

type Draft = Pick<Recipe, 'name' | 'categoryId' | 'description' | 'coverPhotoUrl' | 'cookingTime' | 'difficulty' | 'servings' | 'tags' | 'favorite' | 'ingredients' | 'steps'>

const emptyDraft: Draft = { name: '', categoryId: 'vegetables', description: '', coverPhotoUrl: '', cookingTime: 30, difficulty: '简单', servings: 2, tags: [], favorite: false, ingredients: [{ id: crypto.randomUUID(), name: '', quantity: '', unit: '' }], steps: [{ id: crypto.randomUUID(), instruction: '' }] }

export function RecipeFormPage({ recipe, onSave }: { recipe?: Recipe; onSave: (recipe: Recipe) => void; onPhotoUploaded?: (photoId: string) => void }) {
  const sessionDriveToken = useDriveAccessToken()
  const [draft, setDraft] = useState<Draft>(recipe ? { ...recipe } : emptyDraft)
  const [tagText, setTagText] = useState(recipe?.tags.join('、') ?? '')
  const [error, setError] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoProgress, setPhotoProgress] = useState('')
  const [coverPhotoId, setCoverPhotoId] = useState(recipe?.coverPhotoId ?? '')
  const [driveToken, setDriveToken] = useState('')
  const [driveReady, setDriveReady] = useState(false)
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('')
  const isEditing = Boolean(recipe)
  const activeDriveToken = driveToken || sessionDriveToken

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  useEffect(() => {
    void loadGoogleIdentityServices().then(() => setDriveReady(true)).catch((loadError: Error) => setError(loadError.message))
  }, [])

  useEffect(() => () => {
    if (photoPreviewUrl.startsWith('blob:')) URL.revokeObjectURL(photoPreviewUrl)
  }, [photoPreviewUrl])

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((current) => ({ ...current, [key]: value }))
  const updateIngredient = (index: number, key: keyof Ingredient, value: string) => update('ingredients', draft.ingredients.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item))
  const updateStep = (index: number, instruction: string) => update('steps', draft.steps.map((item, itemIndex) => itemIndex === index ? { ...item, instruction } : item))
  const choosePhoto = async (file?: File) => {
    if (!file) return
    if (!activeDriveToken) {
      setError('请先授权 Google Drive，再选择照片。')
      return
    }
    setError('')
    setPhotoBusy(true)
    setPhotoProgress('正在上传照片…')
    try {
      const uploaded = await uploadRecipePhoto(file, activeDriveToken, recipe?.id ?? crypto.randomUUID(), draft.categoryId)
      setCoverPhotoId(uploaded.id)
      update('coverPhotoUrl', uploaded.url)
      setPhotoPreviewUrl(URL.createObjectURL(file))
      setPhotoProgress('照片已上传到 Google Drive。')
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : '照片上传失败。')
      setPhotoProgress('')
    } finally { setPhotoBusy(false) }
  }
  const authorizeDrive = () => {
    setError('')
    setPhotoBusy(true)
    setPhotoProgress('正在打开 Google Drive 授权…')
    // requestDriveAccess is invoked directly from this tap so mobile browsers
    // may open the Google consent window without treating it as a popup.
    void requestDriveAccess().then((token) => {
      setDriveToken(token)
      setPhotoProgress('Google Drive 已授权。现在可以选择照片。')
    }).catch((authorizationError: Error) => {
      setError(authorizationError.message)
      setPhotoProgress('')
    }).finally(() => setPhotoBusy(false))
  }
  const cancel = () => { if (window.confirm('放弃未保存的更改吗？')) window.location.hash = recipe ? `#/recipe/${recipe.id}` : '#/recipes' }
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!draft.name.trim()) return setError('请填写菜谱名称。')
    const now = new Date().toISOString()
    const saved: Recipe = { ...draft, coverPhotoId, name: draft.name.trim(), description: draft.description.trim(), coverPhotoUrl: draft.coverPhotoUrl.trim() || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=900&q=80', tags: tagText.split(/[、,，]/).map((tag) => tag.trim()).filter(Boolean), ingredients: draft.ingredients.filter((item) => item.name.trim()), steps: draft.steps.filter((item) => item.instruction.trim()), id: recipe?.id ?? crypto.randomUUID(), createdAt: recipe?.createdAt ?? now, createdBy: recipe?.createdBy ?? '家庭成员', updatedAt: recipe?.updatedAt ?? now, updatedBy: '家庭成员' }
    onSave(saved)
    window.location.hash = `#/recipe/${saved.id}`
  }

  return <form className="recipe-form" onSubmit={submit}><a className="back-link" href={recipe ? `#/recipe/${recipe.id}` : '#/recipes'} onClick={(event) => { event.preventDefault(); cancel() }}>← 返回</a><div className="form-heading"><div><p className="eyebrow">{isEditing ? '调整这道菜的做法' : '把好味道留在这里'}</p><h1>{isEditing ? '编辑菜谱' : '添加菜谱'}</h1></div><label className="favorite-check"><input type="checkbox" checked={draft.favorite} onChange={(event) => update('favorite', event.target.checked)} /> 收藏这道菜</label></div>
    {error && <p className="form-error" role="alert">{error}</p>}<div className="form-layout"><section className="form-card"><h2>基本信息</h2><label>菜谱名称 <b>*</b><input value={draft.name} onChange={(event) => update('name', event.target.value)} placeholder="例如：番茄炒蛋" autoFocus /></label><label>分类 <b>*</b><select value={draft.categoryId} onChange={(event) => update('categoryId', event.target.value as Recipe['categoryId'])}>{categories.map((category) => <option value={category.id} key={category.id}>{category.icon} {category.name}</option>)}</select></label><label>简单介绍<textarea value={draft.description} onChange={(event) => update('description', event.target.value)} placeholder="这道菜的口味、适合的场景…" rows={3} /></label><div className="photo-upload"><span>封面照片</span>{!activeDriveToken && <button type="button" className="outline-button" disabled={!driveReady || photoBusy} onClick={authorizeDrive}>{driveReady ? '授权 Google Drive' : '正在准备 Google Drive…'}</button>}<label>选择照片<input type="file" accept="image/jpeg,image/png,image/webp" disabled={!activeDriveToken || photoBusy} onChange={(event) => { void choosePhoto(event.target.files?.[0]); event.currentTarget.value = '' }} /></label></div>{photoProgress && <p className="photo-progress" role="status">{photoProgress}</p>}{photoPreviewUrl ? <img className="photo-preview" src={photoPreviewUrl} alt="菜谱封面预览" /> : draft.coverPhotoUrl && <DriveImage className="photo-preview" fileId={coverPhotoId} src={draft.coverPhotoUrl} alt="菜谱封面预览" />}<label>或填写封面图片网址<input type="url" value={draft.coverPhotoUrl} onChange={(event) => { setPhotoPreviewUrl(''); update('coverPhotoUrl', event.target.value) }} placeholder="https://…" /></label><label>标签 <small>用顿号或逗号分隔</small><input value={tagText} onChange={(event) => setTagText(event.target.value)} placeholder="家常菜、快手菜" /></label><div className="form-row"><label>烹饪时间（分钟）<input type="number" min="1" value={draft.cookingTime} onChange={(event) => update('cookingTime', Number(event.target.value))} /></label><label>难度<select value={draft.difficulty} onChange={(event) => update('difficulty', event.target.value as Recipe['difficulty'])}><option>简单</option><option>中等</option><option>有挑战</option></select></label><label>份量（人）<input type="number" min="1" value={draft.servings} onChange={(event) => update('servings', Number(event.target.value))} /></label></div></section>
      <section className="form-card"><div className="form-section-title"><h2>食材</h2><button type="button" className="small-button" onClick={() => update('ingredients', [...draft.ingredients, { id: crypto.randomUUID(), name: '', quantity: '', unit: '' }])}>＋ 添加</button></div>{draft.ingredients.map((ingredient, index) => <div className="ingredient-row" key={ingredient.id}><input value={ingredient.name} onChange={(event) => updateIngredient(index, 'name', event.target.value)} placeholder="食材" /><input value={ingredient.quantity} onChange={(event) => updateIngredient(index, 'quantity', event.target.value)} placeholder="用量" /><input value={ingredient.unit} onChange={(event) => updateIngredient(index, 'unit', event.target.value)} placeholder="单位" /><button type="button" className="remove-button" aria-label="移除此食材" onClick={() => update('ingredients', draft.ingredients.filter((_, itemIndex) => itemIndex !== index))}>×</button></div>)}</section>
      <section className="form-card"><div className="form-section-title"><h2>做法步骤</h2><button type="button" className="small-button" onClick={() => update('steps', [...draft.steps, { id: crypto.randomUUID(), instruction: '' }])}>＋ 添加</button></div>{draft.steps.map((step, index) => <div className="step-row" key={step.id}><b>{String(index + 1).padStart(2, '0')}</b><textarea value={step.instruction} onChange={(event) => updateStep(index, event.target.value)} placeholder="写下这一步的做法" rows={2} /><button type="button" className="remove-button" aria-label="移除此步骤" onClick={() => update('steps', draft.steps.filter((_, itemIndex) => itemIndex !== index))}>×</button></div>)}</section></div>
    <div className="form-actions"><button type="button" className="outline-button" onClick={cancel}>取消</button><button className="primary-button" type="submit">保存菜谱 →</button></div></form>
}
