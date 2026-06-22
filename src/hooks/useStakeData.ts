import { useMemo } from 'react'
import { formatEther } from 'viem'
import { useAccount, useBlockNumber, useReadContracts } from 'wagmi'
import {
  hasStakeContractAddress,
  stakeContractAddress,
  zeroAddress,
} from '../config/contracts'
import { stakeAbi } from '../contracts/stakeAbi'

function bigintFrom(value: unknown): bigint | undefined {
  if (typeof value === 'bigint') {
    return value
  }

  if (Array.isArray(value)) {
    const firstBigint = value.find((item) => typeof item === 'bigint')
    return typeof firstBigint === 'bigint' ? firstBigint : undefined
  }

  return undefined
}

function tupleBigint(value: unknown, index: number): bigint | undefined {
  if (!Array.isArray(value)) {
    return undefined
  }

  const item = value[index]
  return typeof item === 'bigint' ? item : undefined
}

function formatToken(value?: bigint, fractionDigits = 4) {
  if (value === undefined) {
    return '--'
  }

  const formatted = Number(formatEther(value))
  if (!Number.isFinite(formatted)) {
    return formatEther(value)
  }

  return formatted.toLocaleString(undefined, {
    maximumFractionDigits: fractionDigits,
  })
}

function formatBlock(value?: bigint) {
  return value === undefined ? '--' : value.toLocaleString()
}

export function useStakeData() {
  const { address, chainId } = useAccount()
  const userAddress = address ?? zeroAddress

  const { data: blockNumber } = useBlockNumber({
    query: {
      enabled: hasStakeContractAddress,
      refetchInterval: 12_000,
    },
  })

  const reads = useReadContracts({
    contracts: [
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'users',
        args: [userAddress],
      },
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'pendingMetaNode',
        args: [userAddress],
      },
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'stakingBalance',
        args: [userAddress],
      },
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'balanceOf',
        args: [userAddress],
      },
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'withdrawableBalance',
        args: [userAddress],
      },
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'lockedBalance',
        args: [userAddress],
      },
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'totalStaked',
      },
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'totalStake',
      },
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'maxStakingAmount',
      },
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'maxStakeAmount',
      },
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'startBlock',
      },
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'endBlock',
      },
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'unstakeLockedBlocks',
      },
    ],
    allowFailure: true,
    query: {
      enabled: hasStakeContractAddress,
      refetchInterval: 12_000,
    },
  })

  const data = useMemo(() => {
    const result = reads.data ?? []
    const valueAt = (index: number) =>
      result[index]?.status === 'success' ? result[index].result : undefined

    const userTuple = valueAt(0)
    const stakedAmount =
      tupleBigint(userTuple, 0) ??
      bigintFrom(valueAt(2)) ??
      bigintFrom(valueAt(3))
    const pendingReward =
      bigintFrom(valueAt(1)) ?? tupleBigint(userTuple, 2) ?? 0n
    const withdrawableAmount = bigintFrom(valueAt(4)) ?? 0n
    const lockedAmount = bigintFrom(valueAt(5)) ?? 0n
    const totalStaked = bigintFrom(valueAt(6)) ?? bigintFrom(valueAt(7))
    const maxStakeAmount = bigintFrom(valueAt(8)) ?? bigintFrom(valueAt(9))
    const startBlock = bigintFrom(valueAt(10))
    const endBlock = bigintFrom(valueAt(11))
    const lockedBlocks = bigintFrom(valueAt(12))
    const availableCapacity =
      maxStakeAmount !== undefined && totalStaked !== undefined
        ? maxStakeAmount > totalStaked
          ? maxStakeAmount - totalStaked
          : 0n
        : undefined
    const depositOpen =
      blockNumber !== undefined &&
      (startBlock === undefined || blockNumber >= startBlock) &&
      (endBlock === undefined || blockNumber <= endBlock)

    return {
      stakedAmount,
      pendingReward,
      withdrawableAmount,
      lockedAmount,
      totalStaked,
      maxStakeAmount,
      availableCapacity,
      startBlock,
      endBlock,
      lockedBlocks,
      currentBlock: blockNumber,
      depositOpen,
      formatted: {
        stakedAmount: `${formatToken(stakedAmount)} ETH`,
        pendingReward: `${formatToken(pendingReward)} MetaNode`,
        withdrawableAmount: `${formatToken(withdrawableAmount)} ETH`,
        lockedAmount: `${formatToken(lockedAmount)} ETH`,
        totalStaked: `${formatToken(totalStaked)} ETH`,
        maxStakeAmount: `${formatToken(maxStakeAmount)} ETH`,
        availableCapacity: `${formatToken(availableCapacity)} ETH`,
        startBlock: formatBlock(startBlock),
        endBlock: formatBlock(endBlock),
        lockedBlocks: formatBlock(lockedBlocks),
        currentBlock: formatBlock(blockNumber),
      },
    }
  }, [blockNumber, reads.data])

  return {
    ...data,
    account: address,
    chainId,
    isLoading: reads.isLoading,
    isError: reads.isError,
    refetch: reads.refetch,
  }
}
