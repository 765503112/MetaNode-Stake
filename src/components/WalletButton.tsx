import { useAccount, useConnect, useDisconnect, useSwitchChain } from 'wagmi'
import { appChain } from '../config/wagmi'

// 把完整地址压缩成 0x1234...abcd，适合按钮里展示。
function shortAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

// 钱包按钮根据当前状态切换三种行为：连接钱包、切换网络、断开连接。
export function WalletButton() {
  // useAccount 读取当前钱包地址、链 id 和连接状态。
  const { address, chainId, status } = useAccount()
  const isConnected = status === 'connected'
  // useConnect 获取可用连接器；这里主要使用 injected 钱包。
  const { connect, connectors, isPending } = useConnect()
  // useDisconnect 用于断开当前钱包连接。
  const { disconnect } = useDisconnect()
  // useSwitchChain 用于提示钱包切到 .env 配置的目标链。
  const { switchChain, isPending: isSwitching } = useSwitchChain()

  // 取第一个连接器，也就是配置里的 injected connector。
  const connector = connectors[0]
  // 钱包已连接但链 id 不一致时，需要先切链再允许合约操作。
  const isWrongChain = isConnected && chainId !== appChain.id

  // 未连接钱包：按钮负责触发 connect。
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

  // 已连接但网络错误：按钮负责调用钱包切链。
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

  // 钱包已连接且网络正确：展示短地址，点击可断开连接。
  return (
    <button className="wallet-button" type="button" onClick={() => disconnect()}>
      {address ? shortAddress(address) : 'Disconnect'}
    </button>
  )
}
