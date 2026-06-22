import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ClaimPage } from './pages/ClaimPage'
import { StakePage } from './pages/StakePage'
import { WithdrawPage } from './pages/WithdrawPage'

// App 只负责声明页面路由；公共布局交给 AppShell 统一处理。
function App() {
  return (
    <AppShell>
      <Routes>
        {/* 访问根路径时默认跳转到质押页。 */}
        <Route path="/" element={<Navigate to="/stake" replace />} />
        {/* 三个业务页面分别对应 Stake、Withdraw、Claim。 */}
        <Route path="/stake" element={<StakePage />} />
        <Route path="/withdraw" element={<WithdrawPage />} />
        <Route path="/claim" element={<ClaimPage />} />
      </Routes>
    </AppShell>
  )
}

export default App
