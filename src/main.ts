import { createApp } from 'vue';
import App from './App.vue';
import './style.css';
import * as THREE from 'three';

// Attach THREE to window so components can access vector utilities if needed
(window as any).THREE = THREE;

createApp(App).mount('#app');
