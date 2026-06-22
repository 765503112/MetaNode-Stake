import { parseEther } from 'viem'

export function parsePositiveEth(value: string): bigint | undefined {
  try {
    const parsed = parseEther(value || '0')
    return parsed > 0n ? parsed : undefined
  } catch {
    return undefined
  }
}
