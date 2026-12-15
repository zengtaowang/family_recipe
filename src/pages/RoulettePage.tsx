import { useMemo, useState } from 'react'
import { categories } from '../data/categories'
import { RecipeCard } from '../components/RecipeCard'
import type { CategoryId, Recipe } from '../types/recipe'

type Mode = 'all' | 'category' | 'meal'

export function RoulettePage({ recipes }: { recipes: Recipe[] }) {
  const [mode, setMode] = useState<Mode>('all')
  const [selected, setSelected] = useState<CategoryId[]>(['meat', 'vegetables', 'soup'])
  const [spinning, setSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [result, setResult] = useState<Recipe[]>([])
  const [message, setMessage] = useState('')

  const candidates = useMemo(() => mode === 'all' ? recipes : recipes.filter((recipe) => selected.includes(recipe.categoryId)), [mode, recipes, selected])
  const toggleCategory = (id: CategoryId) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])

  const spin = () => {
    if (spinning) return
    setMessage('')
    setResult([])
    if (mode === 'meal') {
      if (!selected.length) return setMessage('请先选择至少一个分类。')
      const missing = selected.filter((id) => !recipes.some((recipe) => recipe.categoryId === id))
      if (missing.length) return setMessage(`这些分类还没有菜谱：${missing.map((id) => categories.find((category) => category.id === id)?.name).join('、')}。请取消选择或先添加菜谱。`)
      const picks = selected.map((id) => {
        const pool = recipes.filter((recipe) => recipe.categoryId === id)
        return pool[Math.floor(Math.random() * pool.length)]
      })
      setSpinning(true)
      setRotation((value) => value + 1440 + Math.random() * 720)
      window.setTimeout(() => { setResult(picks); setSpinning(false) }, 1700)
      return
    }
    if (!candidates.length) return setMessage(mode === 'all' ? '菜谱簿还是空的，先添加几道菜吧。' : '所选分类里还没有菜谱，请调整分类或先添加菜谱。')
    const winner = candidates[Math.floor(Math.random() * candidates.length)]
    setSpinning(true)
    setRotation((value) => value + 1440 + Math.random() * 720)
    window.setTimeout(() => { setResult([winner]); setSpinning(false) }, 1700)
  }

  return <section className="roulette-page"><div className="roulette-heading"><p className="eyebrow">把选择交给一点好运气</p><h1>今天，吃什么？</h1><p>从你家的菜谱里，抽出下一顿的灵感。</p></div>
    <div className="roulette-layout"><div className="roulette-controls"><p className="eyebrow">选择玩法</p><div className="mode-tabs" role="tablist">{([['all', '全部菜谱'], ['category', '按分类抽选'], ['meal', '搭配一餐']] as [Mode, string][]).map(([id, label]) => <button type="button" role="tab" aria-selected={mode === id} className={mode === id ? 'active' : ''} onClick={() => { setMode(id); setResult([]); setMessage('') }} key={id}>{label}</button>)}</div>
      {mode !== 'all' && <div className="roulette-categories"><p>{mode === 'meal' ? '每个所选分类各抽一道' : '从所选分类的菜谱中抽选'}</p><div>{categories.map((category) => <label key={category.id} className={selected.includes(category.id) ? 'checked' : ''}><input type="checkbox" checked={selected.includes(category.id)} onChange={() => toggleCategory(category.id)} />{category.icon} {category.name}<small>{recipes.filter((recipe) => recipe.categoryId === category.id).length}</small></label>)}</div></div>}
      <div className="roulette-stage"><div className={`roulette-wheel ${spinning ? 'spinning' : ''}`} style={{ transform: `rotate(${rotation}deg)` }}><span>🥬</span><span>🍖</span><span>🥣</span><span>🍰</span><span>🍚</span><span>🍽️</span><b>今天吃</b></div><span className="wheel-pointer">▼</span></div>
      <button type="button" className="primary-button spin-button" onClick={spin} disabled={spinning}>{spinning ? '好运正在转来…' : result.length ? '再转一次 ↻' : '开始抽选 ✦'}</button>
      {message && <p className="roulette-message" role="status">{message}</p>}
    </div><div className="roulette-results" aria-live="polite">{result.length ? <><p className="eyebrow">今晚的答案</p><h2>{mode === 'meal' ? '这桌就这样搭！' : '就决定是它啦！'}</h2><div className="recipe-grid roulette-result-grid">{result.map((recipe) => <RecipeCard recipe={recipe} key={recipe.id} />)}</div></> : <div className="result-placeholder"><span>✦</span><h2>{spinning ? '正在为你挑选…' : '答案会在这里揭晓'}</h2><p>{mode === 'meal' ? '每个分类各抽一道菜，轻松搭好一餐。' : '选好玩法，转一转今天的菜单。'}</p></div>}</div></div>
  </section>
}
