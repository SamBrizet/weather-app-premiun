import axios from 'axios'

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY
const client = axios.create({
  baseURL: 'https://api.openweathermap.org/data/2.5',
  timeout: 10000,
})

const fallback = {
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
  forecast: [
    { day: 'Mon', min: 18, max: 23, icon: '⛅' },
    { day: 'Tue', min: 17, max: 24, icon: '☀️' },
    { day: 'Wed', min: 18, max: 22, icon: '🌦️' },
    { day: 'Thu', min: 16, max: 21, icon: '🌧️' },
    { day: 'Fri', min: 17, max: 23, icon: '⛅' },
  ],
}

function weatherIcon(main) {
  switch (main) {
    case 'Clear': return '☀️'
    case 'Rain': return '🌧️'
    case 'Clouds': return '⛅'
    case 'Thunderstorm': return '⛈️'
    default: return '🌤️'
  }
}

function formatTime(timestamp, timezone) {
  return new Intl.DateTimeFormat('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(new Date((timestamp + timezone) * 1000))
}

export async function getWeatherByCity(city) {
  if (!API_KEY) {
    return { ...fallback, current: { ...fallback.current, city }, usingFallback: true }
  }

  try {
    const [currentResponse, forecastResponse] = await Promise.all([
      client.get('/weather', { params: { q: city, appid: API_KEY, units: 'metric' } }),
      client.get('/forecast', { params: { q: city, appid: API_KEY, units: 'metric' } }),
    ])

    const currentData = currentResponse.data
    const grouped = forecastResponse.data.list.filter((item, index) => index % 8 === 0).slice(0, 5)

    return {
      current: {
        city: currentData.name,
        temp: Math.round(currentData.main.temp),
        feelsLike: Math.round(currentData.main.feels_like),
        humidity: currentData.main.humidity,
        wind: Math.round(currentData.wind.speed * 3.6),
        summary: currentData.weather[0].description,
        localTime: formatTime(currentData.dt, currentData.timezone),
        condition: currentData.weather[0].main,
        icon: weatherIcon(currentData.weather[0].main),
      },
      forecast: grouped.map((item) => ({
        day: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(new Date(item.dt * 1000)),
        min: Math.round(item.main.temp_min),
        max: Math.round(item.main.temp_max),
        icon: weatherIcon(item.weather[0].main),
      })),
      usingFallback: false,
    }
  } catch {
    return { ...fallback, current: { ...fallback.current, city }, usingFallback: true }
  }
}