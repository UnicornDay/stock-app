import React, { useState } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  Title,
  CategoryScale,
  Tooltip,
  Legend
} from "chart.js";
import "./App.css";

ChartJS.register(
  LineElement,
  PointElement,
  LinearScale,
  Title,
  CategoryScale,
  Tooltip,
  Legend
);

function App() {
  const [symbol, setSymbol] = useState("");
  const [stockData, setStockData] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);
  const API_KEY = "RMH8CWALSSPV1XNR"; // replace with your key

  const fetchStock = async () => {
    if (!symbol) return;
    setLoading(true);
    try {
      // Fetch current price
      const quoteRes = await axios.get(`https://www.alphavantage.co/query`, {
        params: {
          function: "GLOBAL_QUOTE",
          symbol: symbol,
          apikey: API_KEY
        }
      });
      setStockData(quoteRes.data["Global Quote"]);

      // Fetch historical data for chart
      const histRes = await axios.get(`https://www.alphavantage.co/query`, {
        params: {
          function: "TIME_SERIES_DAILY",
          symbol: symbol,
          outputsize: "compact", // last ~100 days
          apikey: API_KEY
        }
      });

      const dailyData = histRes.data["Time Series (Daily)"];
      if (dailyData) {
        const dates = Object.keys(dailyData).reverse();
        const prices = dates.map((date) => parseFloat(dailyData[date]["4. close"]));

        setChartData({
          labels: dates,
          datasets: [
            {
              label: `${symbol} Closing Price`,
              data: prices,
              borderColor: "rgb(75, 192, 192)",
              backgroundColor: "rgba(75, 192, 192, 0.2)",
              tension: 0.1
            }
          ]
        });
      }
    } catch (err) {
      console.error("Error fetching stock:", err);
    }
    setLoading(false);
  };

  return (
    <div className="App">
      <h1>📈 Stock App with Chart</h1>
      <div className="search">
        <input
          type="text"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value.toUpperCase())}
          placeholder="Enter stock symbol (e.g., AAPL)"
        />
        <button onClick={fetchStock}>Search</button>
      </div>

      {loading && <p>Loading...</p>}

      {stockData && (
        <div className="stock-card">
          <h2>{stockData["01. symbol"]}</h2>
          <p>Price: ${stockData["05. price"]}</p>
          <p>Change: {stockData["09. change"]}</p>
          <p>Change %: {stockData["10. change percent"]}</p>
        </div>
      )}

      {chartData && (
        <div className="chart-container">
          <Line data={chartData} />
        </div>
      )}
    </div>
  );
}

export default App;
