import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { WalletButton } from './WalletButton'

type AppShellProps = {
  children: ReactNode
}

// 顶部导航配置集中放在数组里，新增页面时只需要扩展这里。
const navItems = [
  { to: '/stake', label: 'Stake' },
  { to: '/withdraw', label: 'Withdraw' },
  { to: '/claim', label: 'Claim' },
]

// AppShell 是全站公共框架：Logo、导航、钱包按钮和页面主体都在这里组合。
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="topbar">
        {/* 点击品牌回到质押首页。 */}
        <NavLink to="/stake" className="brand" aria-label="MetaNode Stake">
          <span className="brand-mark">↯</span>
          <span>MetaNode Stake</span>
        </NavLink>
        {/* NavLink 会自动给当前路由加 active class，CSS 用它做高亮。 */}
        <nav className="nav-tabs" aria-label="Stake navigation">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <WalletButton />
      </header>
      {/* 每个路由页面会作为 children 渲染到主内容区域。 */}
      <main className="main-view">{children}</main>
    </div>
  )
}
