import { defineStore } from 'pinia'
import { getWeatherByCity } from '../services/weatherService.js'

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
      temp: 21,
      feelsLike: 20,
      humidity: 78,
      wind: 14,
      summary: 'Cielo parcialmente nublado con luz suave.',
      localTime: '08:30',
      condition: 'Cloudy',
      icon: '⛅',
    },
    error: '',
    forecast: [],
    theme: 'dark',
    usingFallback: false,
  }),
  actions: {
    initialize() {
      const persisted = readStorage()
      if (persisted) {
        this.theme = persisted.theme
      }
      document.documentElement.dataset.theme = this.theme
    },
    persist() {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme: this.theme }))
    },
    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark'
      document.documentElement.dataset.theme = this.theme
      this.persist()
    },
    async loadCity(city) {
      this.error = ''
      try {
        const response = await getWeatherByCity(city)
        this.current = response.current
        this.forecast = response.forecast
        this.usingFallback = response.usingFallback
      } catch {
        this.error = 'No pudimos cargar el clima de esa ciudad.'
      }
    },
  },
})