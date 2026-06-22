type PageHeaderProps = {
  title: string
  subtitle: string
}

// 页面标题区组件：三个页面共用同一种视觉结构，保持界面一致。
export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <section className="page-header">
      <div className="bolt-orb">↯</div>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </section>
  )
}
