export const stakeAbi = [
  // 质押 ETH 的真实入口：函数本身无参数，质押数量通过交易 value 传入。
  {
    type: 'function',
    name: 'depositETH',
    stateMutability: 'payable',
    inputs: [],
    outputs: [],
  },
  // 发起解质押：传入要解锁的数量，单位是 wei。
  {
    type: 'function',
    name: 'unstake',
    stateMutability: 'nonpayable',
    inputs: [{ name: '_amount', type: 'uint256' }],
    outputs: [],
  },
  // 提取已经完成锁定期的 ETH。
  {
    type: 'function',
    name: 'withdraw',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [],
  },
  // 领取当前账号累计的 MetaNode 奖励。
  {
    type: 'function',
    name: 'claim',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [],
  },
  // 用户信息候选接口：不同合约版本可能用 tuple 返回用户质押和奖励数据。
  {
    type: 'function',
    name: 'users',
    stateMutability: 'view',
    inputs: [{ name: '_account', type: 'address' }],
    outputs: [
      { name: 'stAmount', type: 'uint256' },
      { name: 'finishedMetaNode', type: 'uint256' },
      { name: 'pendingMetaNode', type: 'uint256' },
    ],
  },
  // 用户待领取奖励候选接口。
  {
    type: 'function',
    name: 'pendingMetaNode',
    stateMutability: 'view',
    inputs: [{ name: '_account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // 用户已质押数量候选接口之一。
  {
    type: 'function',
    name: 'stakingBalance',
    stateMutability: 'view',
    inputs: [{ name: '_account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // 用户已质押数量候选接口之二。
  {
    type: 'function',
    name: 'balanceOf',
    stateMutability: 'view',
    inputs: [{ name: '_account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // 当前账号可直接提取的 ETH 数量候选接口。
  {
    type: 'function',
    name: 'withdrawableBalance',
    stateMutability: 'view',
    inputs: [{ name: '_account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // 当前账号仍处于锁定期的 ETH 数量候选接口。
  {
    type: 'function',
    name: 'lockedBalance',
    stateMutability: 'view',
    inputs: [{ name: '_account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // 池子总质押数量候选接口之一。
  {
    type: 'function',
    name: 'totalStaked',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // 池子总质押数量候选接口之二。
  {
    type: 'function',
    name: 'totalStake',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // 池子最大质押额度候选接口之一。
  {
    type: 'function',
    name: 'maxStakingAmount',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // 池子最大质押额度候选接口之二。
  {
    type: 'function',
    name: 'maxStakeAmount',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // 质押开始区块。
  {
    type: 'function',
    name: 'startBlock',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // 质押结束区块。
  {
    type: 'function',
    name: 'endBlock',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // 解质押后需要等待的锁定区块数。
  {
    type: 'function',
    name: 'unstakeLockedBlocks',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const
