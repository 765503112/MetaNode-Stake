import { parseEther } from 'viem'

// 把用户输入的 ETH 数量转成 wei(bigint)；非法、空值或小于等于 0 都返回 undefined。
export function parsePositiveEth(value: string): bigint | undefined {
  try {
    // parseEther 会处理小数精度，避免用 JS number 造成链上金额精度丢失。
    const parsed = parseEther(value || '0')
    return parsed > 0n ? parsed : undefined
  } catch {
    // 用户输入非数字、小数位过多等情况会抛错，这里统一当作无效输入。
    return undefined
  }
}
