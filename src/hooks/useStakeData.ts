import { useMemo } from 'react'
import { formatEther } from 'viem'
import { useAccount, useBlockNumber, useReadContracts } from 'wagmi'
import {
  hasStakeContractAddress,
  stakeContractAddress,
  zeroAddress,
} from '../config/contracts'
import { stakeAbi } from '../contracts/stakeAbi'

// 从合约返回值里提取 bigint。
// 有些函数直接返回 bigint，有些返回 tuple/数组，所以这里做统一兼容。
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

// 从 tuple 结果里按下标取 bigint，比如 users(address) 返回的第 0 项是质押数量。
function tupleBigint(value: unknown, index: number): bigint | undefined {
  if (!Array.isArray(value)) {
    return undefined
  }

  const item = value[index]
  return typeof item === 'bigint' ? item : undefined
}

// 把链上的 wei(bigint) 格式化成可读数字。
// fractionDigits 控制最多展示几位小数，避免页面出现很长的小数。
function formatToken(value?: bigint, fractionDigits = 4) {
  if (value === undefined) {
    return '--'
  }

  // formatEther 先把 wei 转成 ETH 字符串，再尽量转成 Number 做本地化展示。
  const formatted = Number(formatEther(value))
  if (!Number.isFinite(formatted)) {
    return formatEther(value)
  }

  return formatted.toLocaleString(undefined, {
    maximumFractionDigits: fractionDigits,
  })
}

// 区块高度不需要单位换算，只做千分位格式化。
function formatBlock(value?: bigint) {
  return value === undefined ? '--' : value.toLocaleString()
}

// 质押业务的读数据 hook。
// 页面只调用这个 hook，不直接关心每个合约函数怎么读、怎么兜底。
export function useStakeData() {
  // 读取当前钱包地址和链 id；没有连接时用零地址占位，保证读请求参数合法。
  const { address, chainId } = useAccount()
  const userAddress = address ?? zeroAddress

  // 读取当前区块高度，用于判断 deposit window 是否仍然开放。
  const { data: blockNumber } = useBlockNumber({
    query: {
      enabled: hasStakeContractAddress,
      refetchInterval: 12_000,
    },
  })

  // 批量读取合约状态：
  // 这里保留了多个候选函数名，是为了兼容当前 ABI 不完整或不同版本合约命名不一致的情况。
  const reads = useReadContracts({
    contracts: [
      // 候选 1：用户信息结构体/tuple，常见返回 stAmount、finished、pending。
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'users',
        args: [userAddress],
      },
      // 候选 2：用户待领取奖励。
      {
        address: stakeContractAddress,
        abi: stakeAbi,
        functionName: 'pendingMetaNode',
        args: [userAddress],
      },
      // 候选 3/4：用户已质押数量，不同合约可能叫 stakingBalance 或 balanceOf。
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
      // 候选 5/6：可提取和锁定中的数量，用于 Withdraw 页面。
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
      // 候选 7/8：池子总质押数量，不同版本命名可能不同。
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
      // 候选 9/10：池子最大质押额度。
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
      // 时间窗口字段：开始区块、结束区块、解质押锁定区块数。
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
    // 允许单个 read 失败：真实合约没有某个候选函数时，不影响其它函数正常展示。
    allowFailure: true,
    query: {
      enabled: hasStakeContractAddress,
      refetchInterval: 12_000,
    },
  })

  // 把批量读取的原始结果整理成页面更容易使用的数据结构。
  const data = useMemo(() => {
    const result = reads.data ?? []
    // 只取成功的读取结果；失败的候选函数返回 undefined。
    const valueAt = (index: number) =>
      result[index]?.status === 'success' ? result[index].result : undefined

    // 用户 tuple 如果存在，优先从 tuple 取已质押数量；否则尝试其它候选函数。
    const userTuple = valueAt(0)
    const stakedAmount =
      tupleBigint(userTuple, 0) ??
      bigintFrom(valueAt(2)) ??
      bigintFrom(valueAt(3))
    // 奖励优先读 pendingMetaNode(address)，失败时回退到 users tuple 第 2 项。
    const pendingReward =
      bigintFrom(valueAt(1)) ?? tupleBigint(userTuple, 2) ?? 0n
    // Withdraw 页面相关数据：没有读到就按 0 展示，避免按钮误判为可操作。
    const withdrawableAmount = bigintFrom(valueAt(4)) ?? 0n
    const lockedAmount = bigintFrom(valueAt(5)) ?? 0n
    // 池子数据和时间窗口：存在多个候选函数时取第一个成功返回的结果。
    const totalStaked = bigintFrom(valueAt(6)) ?? bigintFrom(valueAt(7))
    const maxStakeAmount = bigintFrom(valueAt(8)) ?? bigintFrom(valueAt(9))
    const startBlock = bigintFrom(valueAt(10))
    const endBlock = bigintFrom(valueAt(11))
    const lockedBlocks = bigintFrom(valueAt(12))
    // 可用容量 = 最大额度 - 当前总质押；如果链上数据缺失就保持 undefined。
    const availableCapacity =
      maxStakeAmount !== undefined && totalStaked !== undefined
        ? maxStakeAmount > totalStaked
          ? maxStakeAmount - totalStaked
          : 0n
        : undefined
    // 当前区块在 [startBlock, endBlock] 内时认为质押窗口开放。
    const depositOpen =
      blockNumber !== undefined &&
      (startBlock === undefined || blockNumber >= startBlock) &&
      (endBlock === undefined || blockNumber <= endBlock)

    return {
      // 原始 bigint 数据：用于按钮启用/禁用、数值比较等逻辑判断。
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
      // 格式化后的字符串：页面展示直接使用这里，避免每个页面重复格式化。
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

  // 对外暴露页面所需的所有数据、加载状态和手动刷新方法。
  return {
    ...data,
    account: address,
    chainId,
    isLoading: reads.isLoading,
    isError: reads.isError,
    refetch: reads.refetch,
  }
}
