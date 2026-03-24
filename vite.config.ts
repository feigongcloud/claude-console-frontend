import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // React 核心库
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // Ant Design
          'antd-vendor': ['antd', '@ant-design/icons'],
          // 图表库
          'charts-vendor': ['recharts'],
          // 工具库
          'utils-vendor': ['axios', 'dayjs'],
        },
      },
    },
    // 代码分割阈值
    chunkSizeWarningLimit: 1000,
  },
})
