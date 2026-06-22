import { useAccount, useConnect, useDisconnect, useSwitchChain } from 'wagmi'
import { appChain } from '../config/wagmi'

function shortAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export function WalletButton() {
  const { address, chainId, status } = useAccount()
  const isConnected = status === 'connected'
  const { connect, connectors, isPending } = useConnect()
  const { disconnect } = useDisconnect()
  const { switchChain, isPending: isSwitching } = useSwitchChain()

  const connector = connectors[0]
  const isWrongChain = isConnected && chainId !== appChain.id

  if (!isConnected) {
    return (
      <button
        className="wallet-button"
        type="button"
        disabled={!connector || isPending}
        onClick={() => connector && connect({ connector })}
      >
        {isPending ? 'Connecting...' : 'Connect Wallet'}
      </button>
    )
  }

  if (isWrongChain) {
    return (
      <button
        className="wallet-button wallet-button-warning"
        type="button"
        disabled={isSwitching}
        onClick={() => switchChain({ chainId: appChain.id })}
      >
        {isSwitching ? 'Switching...' : `Switch to ${appChain.name}`}
      </button>
    )
  }

  return (
    <button className="wallet-button" type="button" onClick={() => disconnect()}>
      {address ? shortAddress(address) : 'Disconnect'}
    </button>
  )
}
