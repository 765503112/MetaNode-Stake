import { useEffect } from 'react'
import { useAccount } from 'wagmi'
import { hasStakeContractAddress } from '../config/contracts'
import { MetricCard } from '../components/MetricCard'
import { PageHeader } from '../components/PageHeader'
import { TransactionStatus } from '../components/TransactionStatus'
import { useStakeData } from '../hooks/useStakeData'
import { useStakeWrite } from '../hooks/useStakeWrite'

export function ClaimPage() {
  const { status } = useAccount()
  const isConnected = status === 'connected'
  const stakeData = useStakeData()
  const stakeWrite = useStakeWrite()
  const { refetch } = stakeData
  const canClaim =
    hasStakeContractAddress &&
    isConnected &&
    stakeData.pendingReward > 0n &&
    !stakeWrite.isPending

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
        <TransactionStatus {...stakeWrite} />
      </div>
    </section>
  )
}
