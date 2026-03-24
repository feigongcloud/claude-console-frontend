/**
 * AI Code Logo Component
 * 结合代码符号和AI神经网络元素的logo
 */

interface AICodeLogoProps {
  size?: number
  className?: string
}

export default function AICodeLogo({ size = 32, className = '' }: AICodeLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* 定义渐变 */}
      <defs>
        <linearGradient id="aiGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.6" />
        </linearGradient>

        <linearGradient id="nodeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.8" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.4" />
        </linearGradient>
      </defs>

      {/* 外圈：六边形边框 */}
      <path
        d="M50 5 L85 27.5 L85 72.5 L50 95 L15 72.5 L15 27.5 Z"
        stroke="url(#aiGradient)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 代码符号：左括号 < */}
      <path
        d="M38 35 L28 50 L38 65"
        stroke="currentColor"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 代码符号：斜杠 / */}
      <path
        d="M55 35 L45 65"
        stroke="currentColor"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />

      {/* 代码符号：右括号 > */}
      <path
        d="M62 35 L72 50 L62 65"
        stroke="currentColor"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* AI神经网络节点 - 顶部 */}
      <circle cx="50" cy="20" r="3" fill="url(#nodeGradient)" />
      <circle cx="35" cy="30" r="2.5" fill="url(#nodeGradient)" />
      <circle cx="65" cy="30" r="2.5" fill="url(#nodeGradient)" />

      {/* AI神经网络节点 - 底部 */}
      <circle cx="50" cy="80" r="3" fill="url(#nodeGradient)" />
      <circle cx="35" cy="70" r="2.5" fill="url(#nodeGradient)" />
      <circle cx="65" cy="70" r="2.5" fill="url(#nodeGradient)" />

      {/* 连接线 - 顶部 */}
      <line x1="50" y1="20" x2="35" y2="30" stroke="url(#nodeGradient)" strokeWidth="1" opacity="0.4" />
      <line x1="50" y1="20" x2="65" y2="30" stroke="url(#nodeGradient)" strokeWidth="1" opacity="0.4" />
      <line x1="35" y1="30" x2="50" y2="40" stroke="url(#nodeGradient)" strokeWidth="1" opacity="0.3" />
      <line x1="65" y1="30" x2="50" y2="40" stroke="url(#nodeGradient)" strokeWidth="1" opacity="0.3" />

      {/* 连接线 - 底部 */}
      <line x1="50" y1="80" x2="35" y2="70" stroke="url(#nodeGradient)" strokeWidth="1" opacity="0.4" />
      <line x1="50" y1="80" x2="65" y2="70" stroke="url(#nodeGradient)" strokeWidth="1" opacity="0.4" />
      <line x1="35" y1="70" x2="50" y2="60" stroke="url(#nodeGradient)" strokeWidth="1" opacity="0.3" />
      <line x1="65" y1="70" x2="50" y2="60" stroke="url(#nodeGradient)" strokeWidth="1" opacity="0.3" />

      {/* 中心能量脉冲点 */}
      <circle cx="50" cy="50" r="2" fill="currentColor" opacity="0.8">
        <animate
          attributeName="r"
          values="2;4;2"
          dur="2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0.8;0.3;0.8"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  )
}
