import { useEffect, useMemo, useState } from 'react'
import { useAccount } from 'wagmi'
import { hasStakeContractAddress } from '../config/contracts'
import { MetricCard } from '../components/MetricCard'
import { PageHeader } from '../components/PageHeader'
import { TransactionStatus } from '../components/TransactionStatus'
import { useStakeData } from '../hooks/useStakeData'
import { useStakeWrite } from '../hooks/useStakeWrite'
import { parsePositiveEth } from '../utils/input'

export function WithdrawPage() {
  const [amount, setAmount] = useState('')
  const { status } = useAccount()
  const isConnected = status === 'connected'
  const stakeData = useStakeData()
  const stakeWrite = useStakeWrite()
  const { refetch } = stakeData

  useEffect(() => {
    if (stakeWrite.isConfirmed) {
      void refetch()
    }
  }, [refetch, stakeWrite.isConfirmed])

  const parsedAmount = parsePositiveEth(amount)
  const amountExceedsStake =
    parsedAmount !== undefined &&
    stakeData.stakedAmount !== undefined &&
    parsedAmount > stakeData.stakedAmount
  const canUnstake = useMemo(
    () =>
      hasStakeContractAddress &&
      isConnected &&
      parsedAmount !== undefined &&
      !amountExceedsStake &&
      !stakeWrite.isPending,
    [amountExceedsStake, isConnected, parsedAmount, stakeWrite.isPending],
  )
  const canWithdraw =
    hasStakeContractAddress &&
    isConnected &&
    stakeData.withdrawableAmount > 0n &&
    !stakeWrite.isPending

  return (
    <section className="page">
      <PageHeader
        title="Withdrawal"
        subtitle="Unlock staked ETH and withdraw available funds"
      />

      <div className="dashboard-grid">
        <MetricCard
          label="Staked Amount"
          value={stakeData.formatted.stakedAmount}
          tone="accent"
        />
        <MetricCard label="Locked" value={stakeData.formatted.lockedAmount} />
        <MetricCard
          label="Withdrawable"
          value={stakeData.formatted.withdrawableAmount}
          tone="warning"
        />
      </div>

      <div className="action-card two-actions">
        <div>
          <label htmlFor="unstake-amount">Amount to Unstake</label>
          <div className="amount-input">
            <input
              id="unstake-amount"
              inputMode="decimal"
              placeholder="0.0"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            <span>ETH</span>
          </div>
          {amountExceedsStake && (
            <p className="field-error">输入数量超过当前已质押数量。</p>
          )}
          <button
            className="primary-action"
            type="button"
            disabled={!canUnstake}
            onClick={() => stakeWrite.unstake(amount)}
          >
            {stakeWrite.isPending ? 'Confirming...' : 'Unstake'}
          </button>
        </div>

        <div className="divider" />

        <div>
          <p className="action-copy">
            解质押后需要等待 {stakeData.formatted.lockedBlocks} 个区块，解锁完成后可提取。
          </p>
          <button
            className="primary-action secondary-action"
            type="button"
            disabled={!canWithdraw}
            onClick={stakeWrite.withdraw}
          >
            Withdraw Available
          </button>
        </div>

        <TransactionStatus {...stakeWrite} />
      </div>
    </section>
  )
}
