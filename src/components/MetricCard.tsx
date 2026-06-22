type MetricCardProps = {
  label: string
  value: string
  tone?: 'normal' | 'accent' | 'warning'
}

// 统一的指标卡片组件，用于展示已质押、待领取、可提取等核心数字。
export function MetricCard({ label, value, tone = 'normal' }: MetricCardProps) {
  return (
    // tone 会拼进 className，CSS 根据 normal/accent/warning 改变强调颜色。
    <div className={`metric-card metric-card-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
