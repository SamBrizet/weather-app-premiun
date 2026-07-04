<script setup>
import { onMounted, ref } from 'vue'
import { useWeatherStore } from './stores/weatherStore.js'

const store = useWeatherStore()
const city = ref('Lima')

onMounted(() => {
  store.initialize()
  store.loadCity(city.value)
})

function submitSearch() {
  if (!city.value.trim()) return
  store.loadCity(city.value)
}
</script>

<template>
  <div class="app-shell">
    <header class="weather-header">
      <div class="brand">
        <span class="brand__mark">WA</span>
        <div>
          <strong>Weather Premium</strong>
          <small>Apple Weather inspired</small>
        </div>
      </div>

      <button type="button" class="ghost-button" @click="store.toggleTheme()">
        {{ store.theme === 'dark' ? 'Light mode' : 'Dark mode' }}
      </button>
    </header>

    <main class="weather-grid">
      <section class="hero-card">
        <form class="search-form" @submit.prevent="submitSearch">
          <input v-model="city" type="search" placeholder="Buscar ciudad" />
          <button type="submit">Buscar</button>
        </form>

        <p class="eyebrow">Current weather</p>
        <h1>{{ store.current.city }}</h1>
        <div class="hero-card__icon">{{ store.current.icon }}</div>
        <strong class="temperature">{{ store.current.temp }}°</strong>
        <p>{{ store.current.summary }}</p>
        <p class="local-time">Hora local: {{ store.current.localTime }}</p>
      </section>

      <section class="details-card">
        <article>
          <span>Feels like</span>
          <strong>{{ store.current.feelsLike }}°</strong>
        </article>
        <article>
          <span>Humidity</span>
          <strong>{{ store.current.humidity }}%</strong>
        </article>
        <article>
          <span>Wind</span>
          <strong>{{ store.current.wind }} km/h</strong>
        </article>
        <article>
          <span>Condition</span>
          <strong>{{ store.current.condition }}</strong>
        </article>
      </section>

      <section class="forecast-card">
        <div>
          <p class="eyebrow">5-day forecast</p>
          <h2>Pronostico extendido</h2>
        </div>

        <div class="forecast-list">
          <article v-for="day in store.forecast" :key="day.day">
            <span>{{ day.day }}</span>
            <strong>{{ day.icon }}</strong>
            <span>{{ day.min }}° / {{ day.max }}°</span>
          </article>
        </div>
      </section>

      <p v-if="store.usingFallback" class="fallback-notice">Mostrando datos de respaldo. Configura `VITE_OPENWEATHER_API_KEY` para datos reales.</p>
      <p v-if="store.error" class="status-card">{{ store.error }}</p>
    </main>
  </div>
</template>
