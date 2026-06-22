import { useEffect, useMemo, useState } from 'react'
import { useAccount } from 'wagmi'
import { hasStakeContractAddress } from '../config/contracts'
import { MetricCard } from '../components/MetricCard'
import { useStakeData } from '../hooks/useStakeData'
import { useStakeWrite } from '../hooks/useStakeWrite'
import { parsePositiveEth } from '../utils/input'
import { PageHeader } from '../components/PageHeader'
import { TransactionStatus } from '../components/TransactionStatus'

// Stake 页面：负责输入 ETH 数量并调用 depositETH() 进行质押。
export function StakePage() {
  // amount 保存输入框里的原始字符串，避免用户输入小数时被 Number 改坏精度。
  const [amount, setAmount] = useState('')
  // 钱包状态用 status 判断，connected 才允许发交易。
  const { status } = useAccount()
  const isConnected = status === 'connected'
  // 读取链上质押数据，用于容量校验和交易成功后的刷新。
  const stakeData = useStakeData()
  // 获取写合约方法和交易状态。
  const stakeWrite = useStakeWrite()
  const { refetch } = stakeData

  // 交易确认后主动刷新链上读数据，让页面展示最新状态。
  useEffect(() => {
    if (stakeWrite.isConfirmed) {
      void refetch()
    }
  }, [refetch, stakeWrite.isConfirmed])

  // 把用户输入转成 wei；非法输入会得到 undefined。
  const parsedAmount = parsePositiveEth(amount)
  // 如果成功读到池子可用容量，就阻止用户输入超过容量的数量。
  const amountExceedsCapacity =
    parsedAmount !== undefined &&
    stakeData.availableCapacity !== undefined &&
    parsedAmount > stakeData.availableCapacity
  // 提交按钮是否可用：
  // 需要配置合约地址、钱包已连接、输入合法、未超过容量，并且当前没有待签名交易。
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
      </div>

      <div className="action-card">
        <label htmlFor="stake-amount">Amount to Stake</label>
        {/* 用户输入 ETH 数量；真正发交易前会用 parseEther 转成 wei。 */}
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
        {/* 点击后调用 useStakeWrite.deposit，最终会发 depositETH() payable 交易。 */}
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
        {/* 展示交易 hash、确认中、确认成功和错误信息。 */}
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
