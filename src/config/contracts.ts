import type { Address } from 'viem'

// 从 .env 读取质押合约地址；Vite 要求前端环境变量以 VITE_ 开头。
const rawStakeAddress = import.meta.env.VITE_STAKE_CONTRACT_ADDRESS as
  | string
  | undefined

// 零地址用于兜底，避免没有配置合约地址时直接构造非法 address。
export const zeroAddress =
  '0x0000000000000000000000000000000000000000' as const

// 如果 .env 里有 0x 开头的地址就使用它，否则使用零地址占位。
export const stakeContractAddress = (
  rawStakeAddress && rawStakeAddress.startsWith('0x')
    ? rawStakeAddress
    : zeroAddress
) as Address

// 页面通过这个布尔值判断是否允许发起真实合约请求。
export const hasStakeContractAddress = stakeContractAddress !== zeroAddress

// MetaNodeStake 是多池合约；ETH 池默认使用 pid=0。
export const stakePoolId = BigInt(import.meta.env.VITE_STAKE_POOL_ID || '0')

// 区块浏览器地址用于把交易 hash 拼成可点击链接。
export const blockExplorerUrl = (
  import.meta.env.VITE_BLOCK_EXPLORER_URL || ''
).replace(/\/$/, '')
