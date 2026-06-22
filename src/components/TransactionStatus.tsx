import { blockExplorerUrl } from '../config/contracts'

type TransactionStatusProps = {
  error?: Error | null
  hash?: `0x${string}`
  isConfirming?: boolean
  isConfirmed?: boolean
}

// 交易状态组件：把 wagmi 返回的 hash、确认中、确认完成和错误统一展示。
export function TransactionStatus({
  error,
  hash,
  isConfirming,
  isConfirmed,
}: TransactionStatusProps) {
  // 没有任何交易状态时不渲染，避免页面出现空白状态框。
  if (!error && !hash && !isConfirming && !isConfirmed) {
    return null
  }

  // 如果配置了区块浏览器，就把交易 hash 拼成可点击的浏览器链接。
  const txUrl = hash && blockExplorerUrl ? `${blockExplorerUrl}/tx/${hash}` : ''

  return (
    <div className="tx-status">
      {hash && (
        <p>
          交易已提交:{' '}
          {txUrl ? (
            <a href={txUrl} target="_blank" rel="noreferrer">
              {hash.slice(0, 10)}...{hash.slice(-8)}
            </a>
          ) : (
            <span>
              {hash.slice(0, 10)}...{hash.slice(-8)}
            </span>
          )}
        </p>
      )}
      {isConfirming && <p>等待链上确认中...</p>}
      {isConfirmed && <p className="tx-success">交易已确认，数据正在刷新。</p>}
      {error && <p className="tx-error">{error.message}</p>}
    </div>
  )
}
