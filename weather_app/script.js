
const $ = (id) => document.getElementById(id);

async function getWeather(query) {   // was: city
    const url = "https://api.openweathermap.org/data/2.5/weather" +
        `?${query}&units=metric&appid=${API_KEY}`;

    $("message").textContent = "Loading...";
    $("result").hidden = true;

    try {
        const response = await fetch(url);
        if (response.status === 401) throw new Error("API key is wrong or not active yet.");
        if (response.status === 404) throw new Error("City not found.");
        if (!response.ok) throw new Error("Something went wrong.");
        const data = await response.json();
        showWeather(data);
        showExtras(data, query);
    } catch (error) {
        $("message").textContent = error.message;
    }
}

function showWeather(data) {
    $("city").textContent = `${data.name}, ${data.sys.country}`;
    $("icon").src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    $("icon").alt = data.weather[0].description;
    $("temp").textContent = `${Math.round(data.main.temp)}°C`;
    $("description").textContent = data.weather[0].description;
    $("feels").textContent = `${Math.round(data.main.feels_like)}°C`;
    $("humidity").textContent = `${data.main.humidity}%`;
    $("wind").textContent = `${data.wind.speed} m/s`;
    $("message").textContent = "";
    $("result").hidden = false;
    showPlus(data);
}

$("searchForm").addEventListener("submit", (event) => {
    event.preventDefault();
    getWeather(`q=${encodeURIComponent($("cityInput").value.trim())}`);
});

$("locationBtn").addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(
        ({ coords }) => getWeather(`lat=${coords.latitude}&lon=${coords.longitude}`),
        () => { $("message").textContent = "Couldn't get your location."; }
    );
});

async function showExtras(data, query) {
    const local = (s) => new Date((s + data.timezone) * 1000).toISOString();
    const today = local(Date.now() / 1000);

    $("date").textContent = `Local time ${today.slice(11, 16)}`;

    const type = data.weather[0].main;
    let look = "clear";
    if (["Rain", "Drizzle", "Thunderstorm"].includes(type)) look = "rain";
    else if (data.weather[0].icon.endsWith("n")) look = "night";
    else if (type !== "Clear") look = "clouds";
    document.body.dataset.weather = look;

    $("forecast").innerHTML = "";
    const response = await fetch("https://api.openweathermap.org/data/2.5/forecast" +
        `?${query}&units=metric&appid=${API_KEY}`);
    if (!response.ok) return;
    const { list } = await response.json();

    // one reading per day, around midday
    list.filter((item) => {
        const time = local(item.dt);
        const hour = Number(time.slice(11, 13));
        return time.slice(0, 10) !== today.slice(0, 10) && hour >= 11 && hour < 14;
    }).forEach((item) => {
        const day = new Date(local(item.dt)).toLocaleDateString("en-IN",
            { weekday: "short", timeZone: "UTC" });
        $("forecast").innerHTML += `<div>${day}
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png" alt="">
            <strong>${Math.round(item.main.temp)}°</strong></div>`;
    });
}
//wear,air quality and next 24 hour 

function clothingAdvice(data) {
    const temp = data.main.feels_like;
    let advice = "Light cotton clothes.";
    if (temp < 15) advice = "Wear a warm jacket.";
    else if (temp < 23) advice = "A light sweater or full sleeves.";
    else if (temp > 32) advice = "Loose, light clothes. Carry water.";

    if (["Rain", "Drizzle", "Thunderstorm"].includes(data.weather[0].main)) {
        advice += " Take an umbrella. ☂️";
    }
    if (data.wind.speed > 8) advice += " It's windy, so a windcheater helps.";
    return advice;
}

async function showPlus(data) {
    $("wear").textContent = clothingAdvice(data);
    $("air").textContent = "Loading...";
    $("chart").innerHTML = "";

    const base = "https://api.openweathermap.org/data/2.5/";
    const place = `lat=${data.coord.lat}&lon=${data.coord.lon}&appid=${API_KEY}`;

    try {
        const [airReply, forecastReply] = await Promise.all([
            fetch(`${base}air_pollution?${place}`),
            fetch(`${base}forecast?${place}&units=metric`)
        ]);
        if (!airReply.ok || !forecastReply.ok) throw new Error();

        const air = (await airReply.json()).list[0];
        const levels = ["Good 😊", "Fair 🙂", "Moderate 😐", "Poor 😷", "Very poor ⚠️"];
        $("air").textContent =
            `${levels[air.main.aqi - 1]} · PM2.5: ${air.components.pm2_5} µg/m³`;

        // 8 readings × 3 hours = 24 hours
        const items = (await forecastReply.json()).list.slice(0, 8);
        const lowest = Math.min(...items.map((i) => i.main.temp));  //use as a reference point

        items.forEach((item) => {
            const hour = new Date((item.dt + data.timezone) * 1000).getUTCHours();
            const height = 20 + (item.main.temp - lowest) * 6;
            $("chart").innerHTML += `<div>${Math.round(item.main.temp)}°
                <span style="height:${Math.min(height, 90)}px"></span>${hour}h</div>`;
        });
    } catch (error) {
        $("air").textContent = "Couldn't load air quality or the chart.";
    }
}