import { Card } from 'antd'
import type { ReactNode } from 'react'
import './StatCard.css'

interface StatCardProps {
  title: string
  value: string | number
  suffix?: string
  icon?: ReactNode
  trend?: {
    value: number
    label: string
    type: 'up' | 'down'
  }
  color?: 'cyan' | 'amber' | 'mint' | 'red' | 'purple'
  loading?: boolean
}

export default function StatCard({
  title,
  value,
  suffix,
  icon,
  trend,
  color = 'cyan',
  loading = false,
}: StatCardProps) {
  return (
    <Card className={`stat-card stat-card-${color}`} loading={loading}>
      <div className="stat-card-header">
        <span className="stat-card-title">{title}</span>
        {icon && <span className="stat-card-icon">{icon}</span>}
      </div>

      <div className="stat-card-content">
        <div className="stat-card-value">
          <span className="value">{value}</span>
          {suffix && <span className="suffix">{suffix}</span>}
        </div>

        {trend && (
          <div className={`stat-card-trend trend-${trend.type}`}>
            <span className="trend-value">
              {trend.type === 'up' ? '↑' : '↓'} {Math.abs(trend.value)}%
            </span>
            <span className="trend-label">{trend.label}</span>
          </div>
        )}
      </div>
    </Card>
  )
}
