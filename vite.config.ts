import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  css: {
    preprocessorOptions: {
      sass: {
        // Переменные из _variables.sass и миксины из _mixins.sass доступны
        // в каждом .sass и <style lang="sass"> без явного @use.
        additionalData:
          '@use "@/assets/variables" as *\n@use "@/assets/mixins" as *\n',
      },
    },
  },
})
