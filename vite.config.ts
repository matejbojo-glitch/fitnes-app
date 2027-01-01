import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Relativne poti: deluje na GitHub Pages ne glede na ime repozitorija.
export default defineConfig({ base: './', plugins: [react()], build: { assetsInlineLimit: 0 } })
