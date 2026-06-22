import { blockExplorerUrl } from '../config/contracts'

type TransactionStatusProps = {
  error?: Error | null
  hash?: `0x${string}`
  isConfirming?: boolean
  isConfirmed?: boolean
}

export function TransactionStatus({
  error,
  hash,
  isConfirming,
  isConfirmed,
}: TransactionStatusProps) {
  if (!error && !hash && !isConfirming && !isConfirmed) {
    return null
  }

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
