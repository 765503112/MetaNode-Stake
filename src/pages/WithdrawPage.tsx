import { useEffect, useMemo, useState } from 'react'
import { useAccount } from 'wagmi'
import { hasStakeContractAddress } from '../config/contracts'
import { MetricCard } from '../components/MetricCard'
import { PageHeader } from '../components/PageHeader'
import { TransactionStatus } from '../components/TransactionStatus'
import { useStakeData } from '../hooks/useStakeData'
import { useStakeWrite } from '../hooks/useStakeWrite'
import { parsePositiveEth } from '../utils/input'

// Withdraw 页面：先 unstake 发起解锁，再 withdraw 提取已解锁资产。
export function WithdrawPage() {
  // 解质押输入框的原始字符串。
  const [amount, setAmount] = useState('')
  // 只有钱包 connected 时才允许写交易。
  const { status } = useAccount()
  const isConnected = status === 'connected'
  // 读取已质押、锁定中、可提取等状态。
  const stakeData = useStakeData()
  // 获取 unstake/withdraw 写合约方法和交易状态。
  const stakeWrite = useStakeWrite()
  const { refetch } = stakeData

  // 任意写交易确认后刷新页面读数据。
  useEffect(() => {
    if (stakeWrite.isConfirmed) {
      void refetch()
    }
  }, [refetch, stakeWrite.isConfirmed])

  // 校验解质押输入是否是一个大于 0 的 ETH 数量。
  const parsedAmount = parsePositiveEth(amount)
  // 输入数量不能超过当前已质押数量。
  const amountExceedsStake =
    parsedAmount !== undefined &&
    stakeData.stakedAmount !== undefined &&
    parsedAmount > stakeData.stakedAmount
  // Unstake 按钮启用条件：地址已配置、钱包已连接、输入合法、未超过已质押数量、没有待处理交易。
  const canUnstake = useMemo(
    () =>
      hasStakeContractAddress &&
      isConnected &&
      parsedAmount !== undefined &&
      !amountExceedsStake &&
      !stakeWrite.isPending,
    [amountExceedsStake, isConnected, parsedAmount, stakeWrite.isPending],
  )
  // Withdraw 按钮启用条件：当前账号已有可提取数量，并且没有待处理交易。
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
          {/* 输入要解锁的 ETH 数量。 */}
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
          {/* 第一步：调用 unstake(amount)，把指定数量从质押状态转为锁定等待状态。 */}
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
          {/* 第二步：锁定期结束且 withdrawableAmount > 0 时，调用 withdraw() 提取资产。 */}
          <button
            className="primary-action secondary-action"
            type="button"
            disabled={!canWithdraw}
            onClick={stakeWrite.withdraw}
          >
            Withdraw Available
          </button>
        </div>

        {/* 两个写操作共用同一个交易状态展示。 */}
        <TransactionStatus {...stakeWrite} />
      </div>
    </section>
  )
}
