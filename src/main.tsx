import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { WagmiProvider } from 'wagmi'
import App from './App.tsx'
import { queryClient, wagmiConfig } from './config/wagmi'
import './index.css'

// 应用入口：把 React 挂载到 index.html 里的 #root 节点。
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* WagmiProvider 提供钱包连接、链配置、合约读写能力。 */}
    <WagmiProvider config={wagmiConfig}>
      {/* QueryClientProvider 给 wagmi 的异步读请求提供缓存和刷新能力。 */}
      <QueryClientProvider client={queryClient}>
        {/* BrowserRouter 让 /stake、/withdraw、/claim 这些前端路由生效。 */}
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </WagmiProvider>
  </StrictMode>,
)
