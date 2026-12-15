import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Repository Pages deploys under /family_recipe/; use VITE_BASE_PATH for a custom domain.
  base: process.env.VITE_BASE_PATH ?? '/family_recipe/',
  plugins: [react()],
})
