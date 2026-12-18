<script setup lang="ts">
import packageInfo from '../../package.json'

const appVersion = packageInfo.version

const projectFacts = [
  { label: 'Current release', value: `v${appVersion}` },
  { label: 'Built with', value: 'Vue 3 + TypeScript + Vite + PWA' },
  { label: 'Focus', value: 'Pokédex browsing and collection progress' },
]

</script>

<template>
  <section class="about-view">
    <article class="about-card">
      <p class="eyebrow">Project overview</p>
      <h2>The Pokédex Project</h2>
      <p class="lead">
        A personal Pokémon tracker for browsing forms, logging normal and shiny collections, tracking hunts, and checking progress.
      </p>

      <div class="facts-grid">
        <div v-for="fact in projectFacts" :key="fact.label" class="fact-card">
          <span>{{ fact.label }}</span>
          <strong>{{ fact.value }}</strong>
        </div>
      </div>

      <section class="about-section">
        <h3>What is already working</h3>
        <p>
          The Pokédex includes search, generation and form filters, pagination, evolution and type-matchup details, and separate normal and shiny tracking across named collections. Hunts tracks reset counts and odds, and the Game provides timed Pokémon encounters that can be added to a collection. Progress can be exported and restored from a single backup file, and the app is configured as an installable PWA.
        </p>
      </section>

      <section class="about-section support-section">
        <h3>Support the project</h3>
        <p>
          If this tracker has been useful, you can support future updates and feature work on Ko-fi.
        </p>
        <a
          href="https://ko-fi.com/luisdfilipe"
          target="_blank"
          rel="noreferrer"
          class="support-button"
        >
          Buy me a coffee
        </a>
      </section>
    </article>
  </section>
</template>

<style scoped>
.about-view {
  display: grid;
  place-items: center;
  padding: 16px;
}

.about-card {
  width: min(760px, 100%);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02)),
    #101010;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.28);
}

.eyebrow {
  color: #ffb4b4;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.8rem;
}

.about-card h2 {
  margin-top: 10px;
  font-size: clamp(2rem, 3vw, 2.6rem);
  font-weight: 800;
}

.lead {
  margin-top: 12px;
  color: rgba(255, 255, 255, 0.72);
  max-width: 60ch;
}

.facts-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 24px;
}

.fact-card,
.about-section {
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
}

.fact-card {
  padding: 16px;
  display: grid;
  gap: 8px;
}

.fact-card span {
  color: rgba(255, 255, 255, 0.56);
  font-size: 0.88rem;
}

.fact-card strong {
  color: #fff;
  font-size: 1rem;
}

.about-section {
  margin-top: 16px;
  padding: 18px;
}

.about-section h3 {
  margin-bottom: 10px;
  font-size: 1.05rem;
  font-weight: 700;
}

.about-section p,
.about-section li {
  color: rgba(255, 255, 255, 0.76);
}

.about-section ul {
  margin: 0;
  padding-left: 18px;
}

.support-section {
  display: grid;
  gap: 14px;
}

.support-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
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

@media (max-width: 720px) {
  .facts-grid {
    grid-template-columns: 1fr;
  }

  .about-card {
    padding: 18px;
  }
}
</style>
