import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 静态产物部署到阿里云 OSS+CDN；base 用相对路径，便于挂任意子路径
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2015',
    outDir: 'dist',
  },
});
