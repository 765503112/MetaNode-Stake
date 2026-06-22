import { QueryClient } from '@tanstack/react-query'
import { createConfig, http } from 'wagmi'
import { injected } from 'wagmi/connectors'
import type { Chain } from 'viem'

// 从 .env 读取链配置；没有配置时默认使用 Sepolia，方便本地先跑起来。
const chainId = Number(import.meta.env.VITE_CHAIN_ID || 11155111)
const chainName = import.meta.env.VITE_CHAIN_NAME || 'Sepolia'
const rpcUrl = import.meta.env.VITE_RPC_URL || undefined
const explorerUrl = import.meta.env.VITE_BLOCK_EXPLORER_URL || undefined

// 自定义 wagmi chain 对象：后续切链、读合约、发交易都会使用它。
export const appChain = {
  id: chainId,
  name: chainName,
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: {
      http: rpcUrl ? [rpcUrl] : [],
    },
  },
  blockExplorers: explorerUrl
    ? {
        default: {
          name: 'Explorer',
          url: explorerUrl,
        },
      }
    : undefined,
} as const satisfies Chain

// wagmi 全局配置：
// 1. chains 指定应用支持的链；
// 2. injected 连接浏览器钱包，比如 MetaMask；
// 3. http transport 负责通过 RPC 与区块链节点通信。
export const wagmiConfig = createConfig({
  chains: [appChain],
  connectors: [injected()],
  transports: {
    [appChain.id]: http(rpcUrl, {
      retryCount: 3,
      retryDelay: 1000,
      timeout: 30_000,
    }),
  },
})

// React Query 客户端：wagmi 的读取 hook 底层会用它做缓存、重试和刷新。
export const queryClient = new QueryClient()
