# Weather Premium

Tiempo es una aplicacion Vue 3 para consultar condiciones meteorologicas actuales y pronostico de cinco dias. Usa Open-Meteo para geocodificar ciudades y obtener los datos, sin requerir una clave API ni un backend.

## Descripcion

Incluye busqueda por ciudad, clima actual, pronostico diario de cinco dias, hora local de cada ubicacion, humedad, viento, sensacion termica, geolocalizacion, unidades Celsius/Fahrenheit, tema claro/oscuro y ciudades recientes.

## Tecnologias

- Vue 3
- Vite
- Pinia
- Open-Meteo Geocoding API y Forecast API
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

No se requiere configurar una API key. La app necesita conexion a internet para consultar Open-Meteo. Si el servicio no responde o no encuentra la ciudad, muestra un mensaje en vez de presentar valores de muestra como clima real.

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
