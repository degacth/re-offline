import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'

import 'ant-design-vue/dist/reset.css'
// Только используемые анимации animate.css, а не весь файл библиотеки
import 'animate.css/source/_vars.css'
import 'animate.css/source/_base.css'
import 'animate.css/source/attention_seekers/pulse.css'
import 'animate.css/source/attention_seekers/tada.css'
import 'animate.css/source/flippers/flip.css'
import 'animate.css/source/zooming_exits/zoomOut.css'
import './assets/main.sass'

import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(Antd)

app.mount('#app')
