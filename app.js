function WeatherApp() {
    this.apiKey = "8af363c02f82071481bb83a9ffd438dc";
    this.baseUrl = "https://api.openweathermap.org/data/2.5";

    this.cityInput = document.getElementById("cityInput");
    this.searchBtn = document.getElementById("searchBtn");
    this.weatherContainer = document.getElementById("weatherContainer");
    this.forecastContainer = document.getElementById("forecastContainer");

    this.recentContainer = document.getElementById("recentSearches");
    this.clearHistoryBtn = document.getElementById("clearHistoryBtn");

    this.recentSearches = [];
}

WeatherApp.prototype.init = function () {
    this.searchBtn.addEventListener("click", this.handleSearch.bind(this));
    this.clearHistoryBtn.addEventListener("click", this.clearHistory.bind(this));

    this.loadRecentSearches();
    this.loadLastCity();
};

WeatherApp.prototype.handleSearch = function () {
    const city = this.cityInput.value.trim();
    if (!city) return;
    this.getWeather(city);
};

WeatherApp.prototype.getWeather = async function (city) {
    try {
        const weatherResponse = await fetch(
            `${this.baseUrl}/weather?q=${city}&appid=${this.apiKey}&units=metric`
        );

        if (!weatherResponse.ok) throw new Error("City not found");

        const weatherData = await weatherResponse.json();

        const forecastResponse = await fetch(
            `${this.baseUrl}/forecast?q=${city}&appid=${this.apiKey}&units=metric`
        );

        const forecastData = await forecastResponse.json();

        this.displayWeather(weatherData);
        this.displayForecast(forecastData);

        this.saveRecentSearch(city);
        localStorage.setItem("lastCity", city);

    } catch (error) {
        alert(error.message);
    }
};

WeatherApp.prototype.displayWeather = function (data) {
    this.weatherContainer.innerHTML = `
        <h2>${data.name}</h2>
        <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">
        <p><strong>${data.main.temp} °C</strong></p>
        <p>${data.weather[0].description}</p>
    `;
};

WeatherApp.prototype.displayForecast = function (data) {
    this.forecastContainer.innerHTML = "";

    const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));

    dailyData.forEach(day => {
        const card = document.createElement("div");
        card.className = "forecast-card";

        card.innerHTML = `
            <p>${new Date(day.dt_txt).toLocaleDateString()}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
            <p>${day.main.temp} °C</p>
        `;

        this.forecastContainer.appendChild(card);
    });
};

/* =====================
   localStorage Methods
===================== */

WeatherApp.prototype.loadRecentSearches = function () {
    const saved = localStorage.getItem("recentSearches");
    if (saved) {
        this.recentSearches = JSON.parse(saved);
        this.displayRecentSearches();
    }
};

WeatherApp.prototype.saveRecentSearch = function (city) {
    city = city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();

    this.recentSearches = this.recentSearches.filter(
        item => item.toLowerCase() !== city.toLowerCase()
    );

    this.recentSearches.unshift(city);

    if (this.recentSearches.length > 5) {
        this.recentSearches.pop();
    }

    localStorage.setItem(
        "recentSearches",
        JSON.stringify(this.recentSearches)
    );

    this.displayRecentSearches();
};

WeatherApp.prototype.displayRecentSearches = function () {
    this.recentContainer.innerHTML = "";

    this.recentSearches.forEach(function (city) {
        const btn = document.createElement("button");
        btn.textContent = city;
        btn.className = "recent-btn";

        btn.addEventListener("click", () => {
            this.getWeather(city);
        });

        this.recentContainer.appendChild(btn);

    }.bind(this));
};

WeatherApp.prototype.loadLastCity = function () {
    const lastCity = localStorage.getItem("lastCity");
    if (lastCity) {
        this.getWeather(lastCity);
    }
};

WeatherApp.prototype.clearHistory = function () {
    localStorage.removeItem("recentSearches");
    localStorage.removeItem("lastCity");

    this.recentSearches = [];
    this.displayRecentSearches();
};

const app = new WeatherApp();
app.init();