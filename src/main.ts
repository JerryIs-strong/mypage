import { createApp } from 'vue'
import './styles/main.css'
import App from './App.vue'
import { useI18n } from './composables/useI18n'
import { useTheme } from './composables/useTheme'

useTheme()
useI18n()

createApp(App).mount('#app')
