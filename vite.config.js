import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [uni()],
    css: {
        preprocessorOptions: {
            scss: {
                // 自动导入全局样式变量
                additionalData: `@import "@/styles/theme.scss";`,
                // 注入样式时使用现代 API
                api: 'modern-compiler'
            }
        }
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'src')
        }
    }
})
