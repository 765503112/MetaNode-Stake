import { parseEther } from 'viem'
import { useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { stakeContractAddress, stakePoolId } from '../config/contracts'
import { stakeAbi } from '../contracts/stakeAbi'

// 质押业务的写交易 hook。
// 页面调用这里的 deposit/unstake/withdraw/claim，不直接拼合约交易参数。
export function useStakeWrite() {
  // useWriteContract 负责唤起钱包签名并把交易发送到链上。
  const write = useWriteContract()
  // useWaitForTransactionReceipt 根据交易 hash 轮询确认状态。
  const receipt = useWaitForTransactionReceipt({
    hash: write.data,
  })

  // Stake 页面调用：把用户输入的 ETH 数量转成 wei，并调用真实合约入口 depositETH()。
  const deposit = (amount: string) => {
    write.writeContract({
      address: stakeContractAddress,
      abi: stakeAbi,
      functionName: 'depositETH',
      value: parseEther(amount),
      gas: 300_000n,
    })
  }

  // Withdraw 页面第一步：发起解质押，参数是要解锁的 ETH 数量(wei)。
  const unstake = (amount: string) => {
    write.writeContract({
      address: stakeContractAddress,
      abi: stakeAbi,
      functionName: 'unstake',
      args: [stakePoolId, parseEther(amount)],
      gas: 300_000n,
    })
  }

  // Withdraw 页面第二步：锁定期结束后，提取已经解锁的资产。
  const withdraw = () => {
    write.writeContract({
      address: stakeContractAddress,
      abi: stakeAbi,
      functionName: 'withdraw',
      args: [stakePoolId],
      gas: 300_000n,
    })
  }

  // Claim 页面调用：领取当前账号可领取的 MetaNode 奖励。
  const claim = () => {
    write.writeContract({
      address: stakeContractAddress,
      abi: stakeAbi,
      functionName: 'claim',
      args: [stakePoolId],
      gas: 300_000n,
    })
  }

  // 统一返回给页面：操作方法、交易 hash、确认状态和错误信息。
  return {
    claim,
    deposit,
    unstake,
    withdraw,
    error: write.error ?? receipt.error,
    hash: write.data,
    isConfirming: receipt.isLoading,
    isConfirmed: receipt.isSuccess,
    isPending: write.isPending,
  }
}
