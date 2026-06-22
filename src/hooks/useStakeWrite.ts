import { parseEther } from 'viem'
import { useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { stakeContractAddress } from '../config/contracts'
import { stakeAbi } from '../contracts/stakeAbi'

export function useStakeWrite() {
  const write = useWriteContract()
  const receipt = useWaitForTransactionReceipt({
    hash: write.data,
  })

  const deposit = (amount: string) => {
    write.writeContract({
      address: stakeContractAddress,
      abi: stakeAbi,
      functionName: 'depositETH',
      value: parseEther(amount),
      gas: 300_000n,
    })
  }

  const unstake = (amount: string) => {
    write.writeContract({
      address: stakeContractAddress,
      abi: stakeAbi,
      functionName: 'unstake',
      args: [parseEther(amount)],
      gas: 300_000n,
    })
  }

  const withdraw = () => {
    write.writeContract({
      address: stakeContractAddress,
      abi: stakeAbi,
      functionName: 'withdraw',
      gas: 300_000n,
    })
  }

  const claim = () => {
    write.writeContract({
      address: stakeContractAddress,
      abi: stakeAbi,
      functionName: 'claim',
      gas: 300_000n,
    })
  }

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
