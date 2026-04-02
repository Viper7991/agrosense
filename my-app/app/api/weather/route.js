import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');
  const pincode = searchParams.get('pincode');
  const API_KEY = process.env.OPENWEATHER_API_KEY;

  if (!API_KEY) {
    return NextResponse.json({ error: "API key is missing" }, { status: 500 });
  }

  try {
    let fetchUrl = '';

    // 1. Determine the query type (Pincode vs GPS)
    if (pincode) {
      // Note: OpenWeather zip API format is {zip},{country_code}. Defaulting to IN (India) based on the project's origins.
      fetchUrl = `https://api.openweathermap.org/data/2.5/forecast?zip=${pincode},IN&units=metric&appid=${API_KEY}`;
    } else if (lat && lon) {
      fetchUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
    } else {
      return NextResponse.json({ error: "Location data missing" }, { status: 400 });
    }

    // 2. Fetch data from OpenWeather
    const response = await fetch(fetchUrl);
    const data = await response.json();

    if (data.cod !== "200") {
      return NextResponse.json({ error: data.message }, { status: 400 });
    }

    // 3. Process the 5-day / 3-hour forecast data into a 3-day advisory
    // OpenWeather returns data in 3-hour chunks (8 chunks per day). 
    // We will grab chunks at index 0 (Today), 8 (Tomorrow), and 16 (Day 3).
    const forecastIndices = [0, 8, 16]; 
    const dayLabels = ["Today", "Tomorrow", "Day 3"];
    
    let overallStatus = "Optimal"; // Default starting point

    const formattedForecast = forecastIndices.map((dataIndex, i) => {
      const dayData = data.list[dataIndex];
      const temp = Math.round(dayData.main.temp);
      const humidity = dayData.main.humidity;
      const windSpeed = Math.round(dayData.wind.speed * 3.6); // Convert m/s to km/h
      const rain = dayData.rain ? dayData.rain['3h'] : 0; // Rain volume in last 3 hours
      const description = dayData.weather[0].description;

      // Basic Agricultural Logic for Fertilization
      let suitability = "Optimal";
      let reason = "Clear conditions";

      if (rain > 5 || windSpeed > 20) {
        suitability = "Avoid";
        reason = `High risk of runoff/drift (${windSpeed}km/h wind, ${rain}mm rain)`;
        if (i === 0) overallStatus = "Avoid"; // If today is bad, overall status is bad
      } else if (rain > 0 || windSpeed > 10 || humidity > 85) {
        suitability = "Marginal";
        reason = `Monitor conditions (${description})`;
        if (i === 0 && overallStatus !== "Avoid") overallStatus = "Marginal";
      }

      return {
        day: dayLabels[i],
        temp: `${temp}°C`,
        humidity: `${humidity}%`,
        wind: `${windSpeed} km/h`,
        rain: rain > 0 ? `${rain}mm expected` : "No rain",
        suitability: suitability,
        reason: reason
      };
    });

    // 4. Return the structured response
    return NextResponse.json({
      locationName: data.city.name,
      currentStatus: overallStatus,
      recommendation: overallStatus === "Avoid" 
        ? "Hold off on applying fertilizer today. High winds or rain increase the risk of runoff." 
        : overallStatus === "Marginal" 
        ? "Proceed with caution. Monitor local conditions closely before application."
        : "Conditions are excellent for nutrient application today. Proceed as planned.",
      forecast: formattedForecast
    });

  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch weather data" }, { status: 500 });
  }
}