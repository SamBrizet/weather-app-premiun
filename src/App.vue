<script setup>
import { computed, onMounted, ref } from 'vue'
import { useWeatherStore } from './stores/weatherStore.js'

const store = useWeatherStore()
const city = ref('Lima')
const locating = ref(false)
const popularCities = ['Lima', 'Bogotá', 'Santiago', 'Madrid', 'Tokio']
const suggestedCities = computed(() => [...new Set([...store.recentCities, ...popularCities])].slice(0, 6))

onMounted(() => {
  store.initialize()
  store.loadCity(city.value)
})

function submitSearch() {
  if (!city.value.trim()) return
  store.loadCity(city.value)
}

function selectCity(name) {
  city.value = name
  store.loadCity(name)
}

function useCurrentLocation() {
  if (!navigator.geolocation) {
    store.error = 'Este navegador no permite consultar la ubicación.'
    return
  }

  locating.value = true
  store.error = ''
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      locating.value = false
      store.loadCoordinates(coords.latitude, coords.longitude)
    },
    () => {
      locating.value = false
      store.error = 'No pudimos acceder a tu ubicación. Revisa los permisos del navegador.'
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
  )
}

function displayTemperature(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—'
  return Math.round(store.unit === 'F' ? (value * 9 / 5) + 32 : value)
}

function conditionLabel(condition) {
  const labels = {
    Clear: 'Despejado', Clouds: 'Nublado', Cloudy: 'Nublado', Rain: 'Lluvia', Drizzle: 'Llovizna',
    Thunderstorm: 'Tormenta', Snow: 'Nieve', Mist: 'Neblina', Fog: 'Niebla',
  }
  return labels[condition] || condition
}
</script>

<template>
  <div class="app-shell">
    <header class="weather-header">
      <div class="brand">
        <span class="brand__mark" aria-hidden="true">WA</span>
        <div>
          <strong>Tiempo</strong>
          <small>El clima, a tu manera</small>
        </div>
      </div>

      <div class="header-actions">
        <div class="unit-toggle" role="group" aria-label="Unidades de temperatura">
          <button type="button" :aria-pressed="store.unit === 'C'" @click="store.toggleUnit('C')"><span :class="{ 'is-selected': store.unit === 'C' }">°C</span></button>
          <button type="button" :aria-pressed="store.unit === 'F'" @click="store.toggleUnit('F')"><span :class="{ 'is-selected': store.unit === 'F' }">°F</span></button>
        </div>
        <button type="button" class="ghost-button" :aria-label="store.theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'" @click="store.toggleTheme()">
          {{ store.theme === 'dark' ? '☼ Claro' : '☾ Oscuro' }}
        </button>
      </div>
    </header>

    <main class="weather-grid">
      <section class="hero-card" aria-labelledby="current-city">
        <div class="hero-card__topline">
          <p class="eyebrow">Ahora mismo</p>
          <span class="live-label">Datos actuales</span>
        </div>
        <h1 id="current-city">{{ store.current.city }}</h1>
        <p class="local-time">Hora local · {{ store.current.localTime }}</p>
        <div class="current-weather">
          <span class="hero-card__icon" aria-hidden="true">{{ store.current.icon }}</span>
          <strong class="temperature">{{ displayTemperature(store.current.temp) }}°</strong>
        </div>
        <p class="summary">{{ store.current.summary }}</p>

        <form class="search-form" @submit.prevent="submitSearch">
          <label class="sr-only" for="city-search">Busca una ciudad</label>
          <input id="city-search" v-model="city" type="search" placeholder="Busca una ciudad" autocomplete="off" required />
          <button type="submit" :disabled="store.loading">Buscar</button>
        </form>
        <span class="loading-indicator" :hidden="!store.loading" role="status">Actualizando el clima…</span>
        <p v-if="store.error" class="search-error" role="alert">{{ store.error }}</p>
      </section>

      <section class="details-card" aria-label="Detalles del clima">
        <article>
          <span class="detail-icon" aria-hidden="true">◉</span>
          <div><span>Sensación térmica</span><strong>{{ displayTemperature(store.current.feelsLike) }}°</strong></div>
        </article>
        <article>
          <span class="detail-icon" aria-hidden="true">◌</span>
          <div><span>Humedad</span><strong>{{ store.current.humidity ?? '—' }}%</strong></div>
        </article>
        <article>
          <span class="detail-icon" aria-hidden="true">↗</span>
          <div><span>Viento</span><strong>{{ store.current.wind ?? '—' }} km/h</strong></div>
        </article>
        <article>
          <span class="detail-icon" aria-hidden="true">☼</span>
          <div><span>Condición</span><strong>{{ conditionLabel(store.current.condition) }}</strong></div>
        </article>
      </section>

      <section class="forecast-card" aria-labelledby="forecast-title">
        <div class="forecast-heading">
          <div>
            <p class="eyebrow">Los próximos días</p>
            <h2 id="forecast-title">Pronóstico de 5 días</h2>
          </div>
          <span class="loading-indicator" :hidden="!store.loading" aria-hidden="true">Cargando</span>
        </div>

        <div class="forecast-list" aria-live="polite">
          <article v-for="day in store.forecast" :key="day.day">
            <span class="forecast-day">{{ day.day }}</span>
            <strong aria-hidden="true">{{ day.icon }}</strong>
            <div class="forecast-temp"><span>{{ displayTemperature(day.min) }}°</span><b>{{ displayTemperature(day.max) }}°</b></div>
          </article>
        </div>
      </section>

      <section class="places-card" aria-label="Búsquedas de ciudades">
        <div class="places-heading"><h2>Explora otra ciudad</h2></div>
        <div class="city-list">
          <button v-for="cityName in suggestedCities" :key="cityName" type="button" class="city-chip" :class="{ 'is-active': cityName.toLowerCase() === store.current.city.toLowerCase() }" @click="selectCity(cityName)">{{ cityName }}</button>
        </div>
        <button type="button" class="ghost-button current-location" :disabled="locating || store.loading" @click="useCurrentLocation">
          {{ locating ? 'Buscando ubicación…' : '⌖ Mi ubicación' }}
        </button>
      </section>
    </main>
  </div>
</template>
