<script setup lang="ts">
import { ref } from 'vue'
import { createGlobalBackup, parseBackup, restoreBackup } from '@/lib/backup'

const backupFile = ref<HTMLInputElement | null>(null)
const backupMessage = ref('')
const backupMessageType = ref<'success' | 'error' | ''>('')

const quickLinks = [
  {
    title: 'Open the Pokedex',
    copy: 'Browse every tracked form, search by name or type, and mark caught variants.',
    to: '/pokedex',
  },
  {
    title: 'Play the Game',
    copy: 'Click around to discover wild Pokémon and add them to your collection.',
    to: '/game',
  },
  {
    title: 'Track your Hunts',
    copy: 'Create and manage individual hunts, track resets and keep your progress organized.',
    to: '/hunts',
  },
  //{
  //  title: 'Check your stats',
  //  copy: 'See completion by generation, type coverage, and the next missing forms worth hunting.',
  //  to: '/stats',
  //},
  //{
  //  title: 'Read the project notes',
  //  copy: 'Get the current scope, release info, and the roadmap for the next pass.',
  //  to: '/about',
  //}
]

const exportBackup = () => {
  try {
    const payload = createGlobalBackup()
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `pokedex-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    backupMessage.value = 'Global backup downloaded.'
    backupMessageType.value = 'success'
  } catch (error) {
    backupMessage.value = `Unable to export backup: ${error instanceof Error ? error.message : String(error)}`
    backupMessageType.value = 'error'
  }
}

const importBackup = () => backupFile.value?.click()

const handleBackupImport = async (event: Event) => {
  const input = event.currentTarget
  if (!(input instanceof HTMLInputElement)) return

  const file = input.files?.item(0)
  if (!file) return

  try {
    const payload = parseBackup(await file.text())
    const scope = payload.pokedex && payload.hunts
      ? 'your Pokédex, game, and hunts data'
      : payload.pokedex
        ? 'your Pokédex and game data'
        : 'your hunts'
    if (!window.confirm(`Replace ${scope} with the data in this backup?`)) return

    restoreBackup(payload)
    backupMessage.value = `Imported backup from ${new Date(payload.exportedAt).toLocaleString()}.`
    backupMessageType.value = 'success'
  } catch (error) {
    backupMessage.value = `Unable to import backup: ${error instanceof Error ? error.message : String(error)}`
    backupMessageType.value = 'error'
  } finally {
    input.value = ''
  }
}
</script>

<template>
  <section class="home-view">
    <div class="hero">
      <p class="eyebrow">Trainer dashboard</p>
      <h2>Build your collection</h2>
    </div>

    <section class="backup-panel">
      <div class="backup-copy">
        <h3>Back up your progress</h3>
        <p>Save or restore your Pokédex collections, game progress, and hunts in one file.</p>
        <p class="backup-note">Importing replaces the data included in the backup.</p>
      </div>
      <div class="backup-actions">
        <button type="button" class="backup-button export" @click="exportBackup">Export all data</button>
        <button type="button" class="backup-button import" @click="importBackup">Import backup</button>
        <input
          ref="backupFile"
          class="backup-input"
          type="file"
          accept="application/json,.json"
          @change="handleBackupImport"
        >
      </div>
      <p v-if="backupMessage" class="backup-message" :class="backupMessageType" role="status">
        {{ backupMessage }}
      </p>
    </section>

    <div class="link-grid">
      <router-link v-for="link in quickLinks" :key="link.title" :to="link.to" class="link-card">
        <span class="link-card-heading">
          <strong>{{ link.title }}</strong>
          <svg
            class="link-card-icon"
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </span>
        <p>{{ link.copy }}</p>
      </router-link>
    </div>

    <section class="support-panel">
      <div class="support-copy">
        <h3>Support the project</h3>
        <p>
          If this tracker has been useful, you can help support future updates and new features on Ko-fi.
        </p>
      </div>
      <a
        href="https://ko-fi.com/luisdfilipe"
        target="_blank"
        rel="noreferrer"
        class="support-button"
      >
        Buy me a coffee
      </a>
    </section>
  </section>
</template>

<style scoped>
.home-view {
  display: grid;
  gap: 20px;
  padding: 12px;
}

.hero {
  padding: 28px 24px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background:
    radial-gradient(circle at top right, rgba(122, 199, 76, 0.18), transparent 28%),
    linear-gradient(135deg, rgba(99, 144, 240, 0.22), rgba(16, 16, 16, 0.96));
}

.eyebrow {
  color: #c7f0b2;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.82rem;
}

.hero h2 {
  margin-top: 10px;
  font-size: clamp(2rem, 4vw, 3.1rem);
  font-weight: 800;
  /*max-width: 14ch;*/
}

.backup-panel {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 22px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
}

.backup-copy {
  display: grid;
  gap: 7px;
}

.backup-copy h3,
.backup-copy p,
.backup-message {
  margin: 0;
}

.backup-copy h3 {
  font-size: 1.1rem;
}

.backup-copy p,
.backup-note {
  color: rgba(255, 255, 255, 0.68);
}

.backup-copy .backup-note {
  font-size: 0.88rem;
}

.backup-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.backup-button {
  min-height: 42px;
  padding: 0 16px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  color: #fff;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.backup-button.export {
  background: rgba(122, 199, 76, 0.16);
}

.backup-button.import {
  background: rgba(99, 144, 240, 0.18);
}

.backup-input {
  display: none;
}

.backup-message {
  flex-basis: 100%;
  font-size: 0.92rem;
}

.backup-message.success {
  color: #bde7a6;
}

.backup-message.error {
  color: #ffb3b3;
}

.hero-copy {
  margin-top: 12px;
  max-width: 62ch;
  color: rgba(255, 255, 255, 0.74);
}

.link-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.link-card {
  display: grid;
  gap: 10px;
  padding: 18px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
  color: #f4f4f4;
}

.link-card-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.link-card strong {
  font-size: 1.05rem;
}

.link-card-icon {
  flex: 0 0 auto;
  color: rgba(255, 255, 255, 0.58);
  transition: color 0.2s ease, transform 0.2s ease;
}

.link-card p {
  color: rgba(255, 255, 255, 0.68);
}

.link-card:hover {
  border-color: rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.06);
}

.link-card:hover .link-card-icon {
  color: #fff;
  transform: translateX(3px);
}

.support-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 20px 22px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
}

.support-copy {
  display: grid;
  gap: 8px;
}

.support-copy h3 {
  margin: 0;
  font-size: 1.1rem;
}

.support-copy p {
  margin: 0;
  color: rgba(255, 255, 255, 0.7);
}

.support-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  background: #ff4747;
  color: #fff;
  text-decoration: none;
  font-weight: 700;
  transition: background 0.2s ease, transform 0.2s ease;
}

.support-button:hover {
  background: #ff5a5a;
  transform: translateY(-1px);
}

@media (max-width: 900px) {
  .link-grid {
    grid-template-columns: 1fr;
  }

  .hero {
    padding: 22px 18px;
  }

  .support-panel {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
