const apiKey = 'TU_API_KEY_DE_WEATHERAPI'; // https://www.weatherapi.com/
const weatherContainer = document.getElementById('weatherContainer');
const errorMessage = document.getElementById('errorMessage');
const cityInput = document.getElementById('cityInput');
const getWeatherBtn = document.getElementById('getWeatherBtn');

getWeatherBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if(city) fetchWeather(city);
});

async function fetchWeather(city) {
    errorMessage.textContent = '';
    weatherContainer.innerHTML = 'Cargando...';

    try {
        const response = await fetch(`https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${city}&lang=es`);
        if(!response.ok) throw new Error('Ciudad no encontrada');
        const data = await response.json();

        weatherContainer.innerHTML = `
            <div class="weather-card">
                <h2>${data.location.name}, ${data.location.country}</h2>
                <p>🌡️ Temperatura: ${data.current.temp_c} °C</p>
                <p>🌬️ Viento: ${data.current.wind_kph} km/h</p>
                <p>💧 Humedad: ${data.current.humidity} %</p>
                <p>☁️ Clima: ${data.current.condition.text}</p>
                <img src="${data.current.condition.icon}" alt="icono clima">
            </div>
        `;
    } catch(err) {
        weatherContainer.innerHTML = '';
        errorMessage.textContent = err.message;
    }
}
