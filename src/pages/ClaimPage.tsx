import { useEffect } from 'react'
import { useAccount } from 'wagmi'
import { hasStakeContractAddress } from '../config/contracts'
import { MetricCard } from '../components/MetricCard'
import { PageHeader } from '../components/PageHeader'
import { TransactionStatus } from '../components/TransactionStatus'
import { useStakeData } from '../hooks/useStakeData'
import { useStakeWrite } from '../hooks/useStakeWrite'

// Claim 页面：读取 pending reward，并调用 claim() 领取 MetaNode 奖励。
export function ClaimPage() {
  // 钱包连接后才允许领取奖励。
  const { status } = useAccount()
  const isConnected = status === 'connected'
  // 读取当前账号的待领取奖励和已质押数量。
  const stakeData = useStakeData()
  // 获取 claim 写合约方法和交易状态。
  const stakeWrite = useStakeWrite()
  const { refetch } = stakeData
  // Claim 按钮启用条件：合约地址已配置、钱包已连接、奖励大于 0、没有待处理交易。
  const canClaim =
    hasStakeContractAddress &&
    isConnected &&
    stakeData.pendingReward > 0n &&
    !stakeWrite.isPending

  // 领取交易确认后刷新奖励余额。
  useEffect(() => {
    if (stakeWrite.isConfirmed) {
      void refetch()
    }
  }, [refetch, stakeWrite.isConfirmed])

  return (
    <section className="page">
      <PageHeader title="Claim Rewards" subtitle="Collect MetaNode rewards" />

      <div className="dashboard-grid compact-grid">
        <MetricCard
          label="Pending Reward"
          value={stakeData.formatted.pendingReward}
          tone="accent"
        />
        <MetricCard label="Staked Amount" value={stakeData.formatted.stakedAmount} />
      </div>

      <div className="action-card claim-card">
        <p className="claim-copy">
          奖励按照合约当前区块和池子状态计算，确认领取后将发送 claim() 交易。
        </p>
        <button
          className="primary-action"
          type="button"
          disabled={!canClaim}
          onClick={stakeWrite.claim}
        >
          {!isConnected
            ? 'Connect Wallet'
            : stakeWrite.isPending
              ? 'Confirming...'
              : 'Claim MetaNode'}
        </button>
        {/* 展示 claim 交易的提交、确认和错误状态。 */}
        <TransactionStatus {...stakeWrite} />
      </div>
    </section>
  )
}
