const appWrapper = document.querySelector('.app-wrapper');
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const cityElement = document.getElementById('city');
const temperatureElement = document.getElementById('temperature');
const descriptionElement = document.getElementById('description');
const humidityElement = document.getElementById('humidity');
const weatherIconElement = document.getElementById('weatherIcon');
const famousCitiesElement = document.getElementById('famousCities');
const userWeatherElement = document.getElementById('userWeather');  

const apiKey = '9622ab4edca10481484edb2b6a87ce80'; 

const famousCities = ['Delhi', 'Hyderabad', 'Mumbai', 'London', 'New York', 'Tokyo', 'Paris'];

searchBtn.addEventListener('click', () => {
    const city = cityInput.value;
    if (city) {
        getWeather(city, 'userWeather');
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value;
        if (city) {
            getWeather(city, 'userWeather');
        }
    }
});

async function getWeather(city, target) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    await processWeatherData(apiUrl, target);
}

async function getWeatherByCoords(lat, lon, target) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    await processWeatherData(apiUrl, target);
}

async function processWeatherData(apiUrl, target) {
    try {
        const response = await fetch(apiUrl);

        if (!response.ok) {
            throw new Error('City/Location not found');
        }

        const data = await response.json();
        
        const weatherCondition = data.weather[0].main.toLowerCase();

        if (target === 'userWeather') {
            userWeatherElement.classList.add('active');

            cityElement.textContent = `${data.name}, ${data.sys.country}`;
            temperatureElement.textContent = `${Math.round(data.main.temp)}°C`;
            descriptionElement.textContent = data.weather[0].description;
            humidityElement.textContent = `${data.main.humidity}%`;
            weatherIconElement.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
            weatherIconElement.alt = data.weather[0].description;
            
            updateBackground(weatherCondition);
        } else {
            const cityWeatherDiv = document.createElement('div');
            cityWeatherDiv.classList.add('city-weather');
            cityWeatherDiv.innerHTML = `
                <div class="city-left">
                    <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" alt="${data.weather[0].description}">
                    <div class="city-info">
                        <h3>${data.name}</h3>
                        <p>${data.weather[0].description}</p>
                    </div>
                </div>
                <div class="city-temp">${Math.round(data.main.temp)}°C</div>
            `;
            
            cityWeatherDiv.addEventListener('click', () => {
                cityInput.value = data.name;
                getWeather(data.name, 'userWeather');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            
            famousCitiesElement.appendChild(cityWeatherDiv);
        }

    } catch (error) {
        if (target === 'userWeather') {
            cityElement.textContent = 'City not found';
            temperatureElement.textContent = '--°C';
            descriptionElement.textContent = 'Unknown';
            humidityElement.textContent = '--%';
            weatherIconElement.src = '';
            alert('Location not found. Please try again.');
        }
    }
}

function updateBackground(condition) {
    appWrapper.className = 'app-wrapper';
    
    const validConditions = ['clear', 'clouds', 'rain', 'snow', 'thunderstorm', 'drizzle', 'mist'];
    
    if (validConditions.includes(condition)) {
        appWrapper.classList.add(`weather-${condition}`);
    } else {
        appWrapper.classList.add('weather-mist');
    }
}

function loadFamousCities() {
    famousCitiesElement.innerHTML = '';
    famousCities.forEach(city => {
        getWeather(city, 'famousCities');
    });
}

function getCurrentLocationWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                getWeatherByCoords(lat, lon, 'userWeather');
            },
            (error) => {
                getWeather('Delhi', 'userWeather');
            }
        );
    } else {
        getWeather('Delhi', 'userWeather');
    }
}

window.addEventListener('load', () => {
    loadFamousCities();
    getCurrentLocationWeather();
});
