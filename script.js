const apiKey = "f4f04552d901ea1235d7eb080485f8fa";
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

window.addEventListener("load", () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(onGeoSuccess, onGeoError);
    } else {
        onGeoError();
    }
});

function onGeoSuccess(position) {
    const { latitude, longitude } = position.coords;
    fetchWeatherByCoords(latitude, longitude);
}

function onGeoError() {
    document.getElementById("cityName").textContent = "Please search for a city";
}

searchBtn.addEventListener("click", () => {
    handleSearch();
});

cityInput.addEventListener("keyup", (event) => {
    if (event.key === "Enter") {
        handleSearch();
    }
});

function handleSearch() {
    const city = cityInput.value.trim();
    if (city === "") {
        alert("Please enter a city name.");
        return;
    }
    fetchWeather(city);
    cityInput.value = "";
}

function fetchWeather(city) {
    showLoadingState("Searching...");

    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

    const currentPromise = fetch(currentUrl).then(response => {
        if (!response.ok) throw new Error("City not found");
        return response.json();
    });

    const forecastPromise = fetch(forecastUrl).then(response => {
        if (!response.ok) throw new Error("Forecast not found");
        return response.json();
    });

    Promise.all([currentPromise, forecastPromise])
        .then(([currentData, forecastData]) => {
            displayWeather(currentData);
            displayForecast(forecastData.list);
        })
        .catch(error => {
            alert(error.message);
            clearDisplay();
        });
}

function fetchWeatherByCoords(lat, lon) {
    showLoadingState("Finding your location...");

    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    const currentPromise = fetch(currentUrl).then(response => response.json());
    const forecastPromise = fetch(forecastUrl).then(response => response.json());

    Promise.all([currentPromise, forecastPromise])
        .then(([currentData, forecastData]) => {
            displayWeather(currentData);
            displayForecast(forecastData.list);
        })
        .catch(error => {
            console.error("Error fetching weather by coordinates:", error);
            clearDisplay();
        });
}

function displayWeather(data) {
    document.getElementById("cityName").textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById("temperature").innerHTML = `${Math.round(data.main.temp)}&deg;C`;
    document.getElementById("feelsLike").innerHTML = `${Math.round(data.main.feels_like)}&deg;C`;
    document.getElementById("humidity").textContent = `${data.main.humidity}%`;
    document.getElementById("windSpeed").textContent = `${data.wind.speed.toFixed(1)} m/s`;

    document.getElementById("description").textContent = data.weather[0].description;

    const iconCode = data.weather[0].icon;
    document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    document.getElementById("weatherIcon").alt = data.weather[0].description;

    const weatherMain = data.weather[0].main;
    const body = document.body;

    if (weatherMain.includes("Clear")) {
        body.className = "weather-clear";
    } else if (weatherMain.includes("Clouds")) {
        body.className = "weather-clouds";
    } else if (weatherMain.includes("Rain") || weatherMain.includes("Drizzle")) {
        body.className = "weather-rain";
    } else if (weatherMain.includes("Snow")) {
        body.className = "weather-snow";
    } else {
        body.className = "weather-default";
    }
}

function displayForecast(list) {
    const forecastContainer = document.getElementById("forecastContainer");
    forecastContainer.innerHTML = "";

    const dailyForecasts = list.filter(item => item.dt_txt.includes("12:00:00"));

    dailyForecasts.slice(0, 5).forEach(item => {
        const date = new Date(item.dt_txt);
        const day = date.toLocaleDateString("en-US", { weekday: "short" });
        const icon = item.weather[0].icon;
        const temp = Math.round(item.main.temp);
        const desc = item.weather[0].main;

        const card = document.createElement("div");
        card.classList.add("forecast-card");
        card.innerHTML = `
            <h4>${day}</h4>
            <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${desc}">
            <p>${temp}&deg;C</p>
            <p>${desc}</p>
        `;
        forecastContainer.appendChild(card);
    });
}

function clearDisplay() {
    document.getElementById("cityName").textContent = "City not found";
    document.getElementById("temperature").textContent = "";
    document.getElementById("description").textContent = "";
    document.getElementById("weatherIcon").src = "";
    document.getElementById("forecastContainer").innerHTML = "";
    document.getElementById("feelsLike").textContent = "";
    document.getElementById("humidity").textContent = "";
    document.getElementById("windSpeed").textContent = "";
}

function showLoadingState(message) {
    document.getElementById("cityName").textContent = message;
    document.getElementById("temperature").textContent = "";
    document.getElementById("description").textContent = "";
    document.getElementById("weatherIcon").src = "";
    document.getElementById("forecastContainer").innerHTML = "";
    document.getElementById("feelsLike").textContent = "";
    document.getElementById("humidity").textContent = "";
    document.getElementById("windSpeed").textContent = "";
}