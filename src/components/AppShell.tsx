import type { ReactNode } from 'react'
import { categories } from '../data/categories'

const navItems = [
  ['/', '首页'],
  ['/recipes', '全部菜谱'],
  ['/favorites', '我的收藏'],
  ['/roulette', '今日吃什么'],
]

export function AppShell({ children, accountEmail, onConnect }: { children: ReactNode; accountEmail?: string; onConnect?: () => void }) {
  const path = window.location.hash.slice(1) || '/'
  const isActive = (href: string) => href === '/' ? path === '/' : path.startsWith(href)

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#/"><span className="brand-mark">✳</span><span>Lu & Zengtao Family<br /><em>Kitchen</em></span></a>
      <nav aria-label="主导航">
        <p className="nav-label">探索菜谱</p>
        {navItems.map(([href, label]) => <a className={isActive(href) ? 'nav-link active' : 'nav-link'} href={`#${href}`} key={href}>{label}</a>)}
        <p className="nav-label category-label">分类</p>
        {categories.map((category) => <a className={path === `/category/${category.id}` ? 'nav-link active' : 'nav-link'} href={`#/category/${category.id}`} key={category.id}><span>{category.icon}</span>{category.name}</a>)}
      </nav>
      <button className="sidebar-note" type="button" onClick={onConnect}><span>☁</span><div><strong>{accountEmail ? '云端已连接' : 'Google 云端菜谱'}</strong><small>{accountEmail ?? '点击连接并加载家庭菜谱'}</small></div></button>
    </aside>
    <header className="mobile-header"><a className="brand" href="#/"><span className="brand-mark">✳</span><span>Lu &amp; Zengtao Family<br /><em>Kitchen</em></span></a>{accountEmail ? <span className="account-chip">已连接</span> : <button className="add-button compact" onClick={onConnect}>连接 Google</button>}</header>
    <button className="google-connect" type="button" onClick={onConnect} disabled={!onConnect}>{accountEmail ? `☁ ${accountEmail}` : '连接 Google 云端'}</button>
    <main className="content">{children}</main>
    <nav className="mobile-nav" aria-label="手机导航">
      {[
        ['/', '⌂', '首页'],
        ['/recipes', '▤', '菜谱'],
        ['/recipes/new', '＋', '添加'],
        ['/favorites', '♡', '收藏'],
        ['/roulette', '✳', '选菜'],
      ].map(([href, icon, label]) => {
        const active = href === '/recipes' ? path === '/recipes' || path.startsWith('/category/') || path.startsWith('/recipe/') : isActive(href)
        return <a href={`#${href}`} key={href} className={`${active ? 'active ' : ''}${href === '/recipes/new' ? 'mobile-nav-add' : ''}`} aria-current={active ? 'page' : undefined}><span aria-hidden="true">{icon}</span><small>{label}</small></a>
      })}
    </nav>
  </div>
}
