import { defineStore } from 'pinia'
import { getWeatherByCity, getWeatherByCoords } from '../services/weatherService.js'

const STORAGE_KEY = 'weather-premium-store'

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const useWeatherStore = defineStore('weather', {
  state: () => ({
    current: {
      city: 'Lima',
      temp: null,
      feelsLike: null,
      humidity: null,
      wind: null,
      summary: 'Consultando las condiciones actuales…',
      localTime: '—',
      condition: '—',
      icon: '⌛',
    },
    error: '',
    forecast: [],
    theme: 'dark',
    unit: 'C',
    recentCities: [],
    loading: false,
    requestId: 0,
    usingFallback: false,
  }),
  actions: {
    initialize() {
      const persisted = readStorage()
      if (persisted) {
        this.theme = persisted.theme === 'light' ? 'light' : 'dark'
        this.unit = persisted.unit === 'F' ? 'F' : 'C'
        this.recentCities = Array.isArray(persisted.recentCities) ? persisted.recentCities.slice(0, 4) : []
      }
      document.documentElement.dataset.theme = this.theme
    },
    persist() {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
          theme: this.theme,
          unit: this.unit,
          recentCities: this.recentCities,
        }))
      } catch {
        this.error = 'No pudimos guardar tus preferencias en este navegador.'
      }
    },
    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark'
      document.documentElement.dataset.theme = this.theme
      this.persist()
    },
    toggleUnit(unit) {
      this.unit = unit
      this.persist()
    },
    rememberCity(city) {
      if (!city || /ubicación/i.test(city)) return
      this.recentCities = [city, ...this.recentCities.filter((item) => item.toLowerCase() !== city.toLowerCase())].slice(0, 4)
      this.persist()
    },
    applyResponse(response) {
      this.current = response.current
      this.forecast = response.forecast
      this.usingFallback = response.usingFallback
    },
    async loadCity(city) {
      const query = city.trim()
      if (!query) return
      const request = ++this.requestId
      this.loading = true
      this.error = ''
      try {
        const response = await getWeatherByCity(query)
        if (request !== this.requestId) return
        this.applyResponse(response)
        this.rememberCity(response.current.city)
      } catch (error) {
        if (request === this.requestId) this.error = error.message || 'No pudimos cargar el clima de esa ciudad.'
      } finally {
        if (request === this.requestId) this.loading = false
      }
    },
    async loadCoordinates(latitude, longitude) {
      const request = ++this.requestId
      this.loading = true
      this.error = ''
      try {
        const response = await getWeatherByCoords(latitude, longitude)
        if (request !== this.requestId) return
        this.applyResponse(response)
        this.rememberCity(response.current.city)
      } catch (error) {
        if (request === this.requestId) this.error = error.message || 'No pudimos obtener el clima de tu ubicación.'
      } finally {
        if (request === this.requestId) this.loading = false
      }
    },
  },
})