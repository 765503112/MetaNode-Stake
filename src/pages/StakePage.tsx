import { useEffect, useMemo, useState } from 'react'
import { useAccount } from 'wagmi'
import { hasStakeContractAddress } from '../config/contracts'
import { useStakeData } from '../hooks/useStakeData'
import { useStakeWrite } from '../hooks/useStakeWrite'
import { parsePositiveEth } from '../utils/input'
import { MetricCard } from '../components/MetricCard'
import { PageHeader } from '../components/PageHeader'
import { TransactionStatus } from '../components/TransactionStatus'

export function StakePage() {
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
  const amountExceedsCapacity =
    parsedAmount !== undefined &&
    stakeData.availableCapacity !== undefined &&
    parsedAmount > stakeData.availableCapacity
  const canSubmit = useMemo(
    () => {
      const result =
        hasStakeContractAddress &&
        isConnected &&
        parsedAmount !== undefined &&
        !amountExceedsCapacity &&
        !stakeWrite.isPending
      console.table({
        hasStakeContractAddress,
        status,
        isConnected,
        parsedAmount,
        amountExceedsCapacity,
        isPending: stakeWrite.isPending,
        canSubmit: result,
      })
      return result
    },
    [amountExceedsCapacity, isConnected, parsedAmount, stakeWrite.isPending, status],
  )

  return (
    <section className="page">
      <PageHeader title="MetaNode Stake" subtitle="Stake ETH to earn tokens" />
{/* 
      <div className="dashboard-grid">
        <MetricCard
          label="Staked Amount"
          value={stakeData.formatted.stakedAmount}
          tone="accent"
        />
        <MetricCard label="Pool Total" value={stakeData.formatted.totalStaked} />
        <MetricCard
          label="Available Capacity"
          value={stakeData.formatted.availableCapacity}
        />
      </div> */}

      <div className="action-card">
        <label htmlFor="stake-amount">Amount to Stake</label>
        <div className="amount-input">
          <input
            id="stake-amount"
            inputMode="decimal"
            placeholder="0.0"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <span>ETH</span>
        </div>
        {amountExceedsCapacity && (
          <p className="field-error">输入数量超过当前可质押容量。</p>
        )}
        <button
          className="primary-action"
          type="button"
          disabled={!canSubmit}
          onClick={() => stakeWrite.deposit(amount)}
        >
          {!isConnected
            ? 'Connect Wallet'
            : stakeWrite.isPending
              ? 'Confirming...'
              : 'Stake ETH'}
        </button>
        <TransactionStatus {...stakeWrite} />
      </div>

      {/* <div className="timeline-card">
        <div>
          <span>Max</span>
          <strong>{stakeData.formatted.maxStakeAmount}</strong>
        </div>
        <div>
          <span>Current Block</span>
          <strong>{stakeData.formatted.currentBlock}</strong>
        </div>
        <div>
          <span>Start Block</span>
          <strong>{stakeData.formatted.startBlock}</strong>
        </div>
        <div>
          <span>End Block</span>
          <strong>{stakeData.formatted.endBlock}</strong>
        </div>
        <div>
          <span>Deposit Window</span>
          <strong>{stakeData.depositOpen ? 'Open' : 'Closed'}</strong>
        </div>
        <p>
          0.1% 日息，仅有被存满时计算；deposit window 内可进入，达到上限后停止接收新质押。
        </p>
      </div> */}

    </section>
  )
}
