const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

const conditions = [
  { codes: [0], label: 'Despejado', icon: '☀️' },
  { codes: [1], label: 'Mayormente despejado', icon: '🌤️' },
  { codes: [2], label: 'Parcialmente nublado', icon: '⛅' },
  { codes: [3], label: 'Nublado', icon: '☁️' },
  { codes: [45, 48], label: 'Niebla', icon: '🌫️' },
  { codes: [51, 53, 55, 56, 57], label: 'Llovizna', icon: '🌦️' },
  { codes: [61, 63, 65, 66, 67, 80, 81, 82], label: 'Lluvia', icon: '🌧️' },
  { codes: [71, 73, 75, 77, 85, 86], label: 'Nieve', icon: '❄️' },
  { codes: [95, 96, 99], label: 'Tormenta', icon: '⛈️' },
]

function conditionFor(code) {
  return conditions.find((condition) => condition.codes.includes(code)) || {
    label: 'Condición variable',
    icon: '🌤️',
  }
}

async function fetchJson(url, params) {
  const query = new URLSearchParams(params)
  const response = await fetch(`${url}?${query}`, { signal: AbortSignal.timeout(12000) })

  if (!response.ok) {
    throw new Error('El servicio meteorológico no está disponible por el momento.')
  }

  return response.json()
}

async function getForecast(latitude, longitude, city) {
  const data = await fetchJson(FORECAST_URL, {
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    forecast_days: '5',
    timezone: 'auto',
    wind_speed_unit: 'kmh',
  })

  if (!data.current || !data.daily || !data.timezone) {
    throw new Error('No recibimos datos del clima para esta ubicación.')
  }

  const currentCondition = conditionFor(data.current.weather_code)
  const localTime = new Intl.DateTimeFormat('es', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: data.timezone,
  }).format(new Date())

  return {
    current: {
      city,
      temp: Math.round(data.current.temperature_2m),
      feelsLike: Math.round(data.current.apparent_temperature),
      humidity: data.current.relative_humidity_2m,
      wind: Math.round(data.current.wind_speed_10m),
      summary: currentCondition.label,
      localTime,
      condition: currentCondition.label,
      icon: currentCondition.icon,
    },
    forecast: data.daily.time.map((date, index) => {
      const forecastCondition = conditionFor(data.daily.weather_code[index])
      return {
        day: new Intl.DateTimeFormat('es', { weekday: 'short', timeZone: 'UTC' })
          .format(new Date(`${date}T12:00:00Z`))
          .replace('.', ''),
        min: Math.round(data.daily.temperature_2m_min[index]),
        max: Math.round(data.daily.temperature_2m_max[index]),
        icon: forecastCondition.icon,
      }
    }),
    timezone: data.timezone,
    usingFallback: false,
  }
}

export async function getWeatherByCity(city) {
  const query = city.trim()
  if (!query) throw new Error('Escribe una ciudad para buscar.')

  const locationData = await fetchJson(GEOCODING_URL, {
    name: query,
    count: '1',
    language: 'es',
    format: 'json',
  })
  const location = locationData.results?.[0]

  if (!location) {
    throw new Error(`No encontramos "${query}". Revisa el nombre e inténtalo de nuevo.`)
  }

  const displayName = [location.name, location.country].filter(Boolean).join(', ')
  return getForecast(location.latitude, location.longitude, displayName)
}

export function getWeatherByCoords(latitude, longitude) {
  return getForecast(latitude, longitude, 'Mi ubicación')
}