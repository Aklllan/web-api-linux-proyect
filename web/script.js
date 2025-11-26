const API_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

const buscador = document.getElementById('buscador');
const tipoCiudad = document.getElementById('tipoCiudad');
const weatherInfo = document.getElementById('weatherInfo');
const errorMsg = document.getElementById('error');

console.log("Script cargado y funcionando");

buscador.addEventListener('click', buscarClima);
tipoCiudad.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') buscarClima();
});

async function buscarClima() {
    const city = tipoCiudad.value.trim();
    
    if (!city) {
        mostrarError('Por favor escribe una ciudad');
        return;
    }
    
    try {
        // Paso 1: Obtener coordenadas de la ciudad
        const geoResponse = await fetch(`${GEOCODING_URL}?name=${city}&count=1&language=es&format=json`);
        const geoData = await geoResponse.json();
        
        if (!geoData.results || geoData.results.length === 0) {
            mostrarError('Ciudad no encontrada');
            return;
        }
        
        const { latitude, longitude, name } = geoData.results[0];
        
        // Paso 2: Obtener datos del clima
        const weatherResponse = await fetch(
            `${API_URL}?latitude=${latitude}&longitude=${longitude}&current_weather=true`
        );
        const weatherData = await weatherResponse.json();
        
        mostrarClima(name, weatherData.current_weather);
        
    } catch (error) {
        mostrarError('Error al obtener datos del clima');
        console.error(error);
    }
}

function mostrarClima(city, weather) {
    document.getElementById('ciudad').textContent = city;
    document.getElementById('temperatura').textContent = `${Math.round(weather.temperature)}°C`;
    document.getElementById('desc').textContent = obtenerDescripcion(weather.weathercode);
    
    weatherInfo.classList.remove('hidden');
    errorMsg.classList.add('hidden');
}

function mostrarError(mensaje) {
    errorMsg.textContent = mensaje;
    errorMsg.classList.remove('hidden');
    weatherInfo.classList.add('hidden');
}

function obtenerDescripcion(code) {
    const descripciones = {
        0: 'Despejado',
        1: 'Mayormente despejado',
        2: 'Parcialmente nublado',
        3: 'Nublado',
        45: 'Neblina',
        48: 'Neblina con escarcha',
        51: 'Llovizna ligera',
        61: 'Lluvia ligera',
        63: 'Lluvia moderada',
        65: 'Lluvia fuerte',
        71: 'Nevada ligera',
        95: 'Tormenta'
    };
    return descripciones[code] || 'Desconocido';
}
