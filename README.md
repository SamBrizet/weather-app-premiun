# Weather Premium

Weather Premium es una aplicacion Vue 3 para consultar clima actual y pronostico extendido con una UI inspirada en Apple Weather. Funciona sin backend y puede usar OpenWeather o un dataset local de respaldo.

## Descripcion

Incluye busqueda por ciudad, clima actual, pronostico de 5 dias, hora local, humedad, viento, sensacion termica, modo oscuro y layout responsive.

## Tecnologias

- Vue 3
- Vite
- Pinia
- Axios
- Composition API
- ESLint

## Capturas

- Placeholder: current weather
- Placeholder: forecast cards
- Placeholder: dark mode

## Instalacion

```sh
npm install
cp .env.example .env
```

Completa `VITE_OPENWEATHER_API_KEY` para consumir OpenWeather real. Sin clave, la app usa un fallback local.

## Scripts

```sh
npm run dev
npm run build
npm run preview
npm run lint
```

## Deploy

Preparado para Netlify usando `npm run build` y publicando la carpeta `dist`.

## Licencia

Proyecto de portafolio para fines demostrativos.
