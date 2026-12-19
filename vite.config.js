import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { versionApp } from './versionApp.js'

export default defineConfig({
  plugins: [react(), versionApp()],
})
