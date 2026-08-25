<template>
  <div class="modal-backdrop" @click.self="close">
    <div class="modal-container glass-panel help-panel">
      <div class="hud-corner-tl"></div>
      <div class="hud-corner-tr"></div>
      <div class="hud-corner-bl"></div>
      <div class="hud-corner-br"></div>

      <!-- Modal Header -->
      <div class="modal-header">
        <div class="header-left">
          <span class="modal-icon">⌨️</span>
          <div class="modal-title-group">
            <h2 class="modal-title">COMMAND CONTROLS & SHORTCUTS</h2>
            <span class="modal-subtitle">NovaSphere 全局交互与键盘快捷键指南</span>
          </div>
        </div>
        <button class="sci-btn close-btn" @click="close">✕</button>
      </div>

      <!-- Shortcuts Grid -->
      <div class="shortcuts-grid">
        <div class="shortcut-category">
          <span class="category-title">🎮 镜头视角与导航控制 (CAMERA & VIEW)</span>
          <div class="key-list">
            <div class="key-item">
              <span class="key-combo"><kbd>鼠标左键拖拽</kbd></span>
              <span class="key-desc">全景自由旋转 3D 视角</span>
            </div>
            <div class="key-item">
              <span class="key-combo"><kbd>鼠标滚轮</kbd></span>
              <span class="key-desc">无级缩放距离 (Zoom In / Out)</span>
            </div>
            <div class="key-item">
              <span class="key-combo"><kbd>C</kbd></span>
              <span class="key-desc">开启/关闭 电影级自动巡航导览</span>
            </div>
            <div class="key-item">
              <span class="key-combo"><kbd>Esc</kbd></span>
              <span class="key-desc">重置镜头并返回全景宇宙视角</span>
            </div>
            <div class="key-item">
              <span class="key-combo"><kbd>H</kbd></span>
              <span class="key-desc">一键全屏隐藏/唤出 HUD 界面</span>
            </div>
          </div>
        </div>

        <div class="shortcut-category">
          <span class="category-title">⏳ 时间演进与轨道控制 (TIME WARP)</span>
          <div class="key-list">
            <div class="key-item">
              <span class="key-combo"><kbd>Space</kbd></span>
              <span class="key-desc">暂停 / 恢复太阳系公转自转物理演进</span>
            </div>
            <div class="key-item">
              <span class="key-combo"><kbd>O</kbd></span>
              <span class="key-desc">显示 / 隐藏行星轨道几何线</span>
            </div>
            <div class="key-item">
              <span class="key-combo"><kbd>P</kbd></span>
              <span class="key-desc">一键无 UI 4K 太空高清摄影壁纸捕获</span>
            </div>
          </div>
        </div>

        <div class="shortcut-category span-full">
          <span class="category-title">🪐 数字键天体曲率跃迁 (NUMERICAL WARP JUMP)</span>
          <div class="num-keys-grid">
            <div class="num-item"><kbd>0</kbd> 太阳 (Sun)</div>
            <div class="num-item"><kbd>1</kbd> 水星 (Mercury)</div>
            <div class="num-item"><kbd>2</kbd> 金星 (Venus)</div>
            <div class="num-item"><kbd>3</kbd> 地球 (Earth)</div>
            <div class="num-item"><kbd>4</kbd> 火星 (Mars)</div>
            <div class="num-item"><kbd>5</kbd> 木星 (Jupiter)</div>
            <div class="num-item"><kbd>6</kbd> 土星 (Saturn)</div>
            <div class="num-item"><kbd>7</kbd> 天王星 (Uranus)</div>
            <div class="num-item"><kbd>8</kbd> 海王星 (Neptune)</div>
            <div class="num-item"><kbd>9</kbd> 冥王星 (Pluto)</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { soundSynth } from '../audio/SoundSynthesizer';

const emit = defineEmits<{
  (e: 'close'): void;
}>();

function close() {
  soundSynth.playUIClick();
  emit('close');
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(1, 3, 10, 0.75);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  animation: fadeIn 0.25s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.help-panel {
  width: 780px;
  max-width: 92vw;
  display: flex;
  flex-direction: column;
  padding: 24px;
  background: rgba(10, 16, 32, 0.9);
  border: 1px solid var(--accent-cyan);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.8), 0 0 30px rgba(0, 240, 255, 0.2);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(0, 240, 255, 0.2);
  padding-bottom: 16px;
  margin-bottom: 16px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.modal-icon { font-size: 1.8rem; }

.modal-title {
  font-family: var(--font-title);
  font-size: 1.15rem;
  font-weight: 900;
  letter-spacing: 1.5px;
  color: #ffffff;
}

.modal-subtitle {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--accent-cyan);
}

.close-btn {
  font-size: 1rem;
  padding: 4px 10px;
}

.shortcuts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.span-full {
  grid-column: span 2;
}

.shortcut-category {
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.05);
  padding: 14px;
  border-radius: 8px;
}

.category-title {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--accent-cyan);
  margin-bottom: 10px;
  display: block;
}

.key-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.key-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.8rem;
}

kbd {
  background: rgba(0, 240, 255, 0.15);
  border: 1px solid var(--accent-cyan);
  padding: 2px 8px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--accent-cyan);
  font-weight: 700;
}

.key-desc {
  color: #cbd5e1;
  font-size: 0.75rem;
}

.num-keys-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
}

.num-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: #ffffff;
}
</style>
