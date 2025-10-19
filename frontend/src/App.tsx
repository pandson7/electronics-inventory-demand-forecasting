import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import './App.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const API_URL = 'https://6jps8r7xy7.execute-api.us-east-1.amazonaws.com/prod';

interface Product {
  id: string;
  name: string;
  category: string;
  current_stock: number;
}

interface Forecast {
  date: string;
  demand: number;
  confidence: number;
}

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [forecast, setForecast] = useState<Forecast[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products`);
      const data = await response.json();
      setProducts(data);
      if (data.length > 0) {
        setSelectedProduct(data[0].id);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const generateForecast = async () => {
    if (!selectedProduct) return;
    
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/forecast/${selectedProduct}`, {
        method: 'POST'
      });
      const data = await response.json();
      setForecast(data);
    } catch (error) {
      console.error('Error generating forecast:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = {
    labels: forecast.map(f => f.date),
    datasets: [
      {
        label: 'Predicted Demand',
        data: forecast.map(f => f.demand),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1,
      },
      {
        label: 'Confidence Level',
        data: forecast.map(f => f.confidence * 100),
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        tension: 0.1,
        yAxisID: 'y1',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Electronics Inventory Demand Forecast (30 Days)',
      },
    },
    scales: {
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'Demand (Units)',
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'Confidence (%)',
        },
        grid: {
          drawOnChartArea: false,
        },
        max: 100,
        min: 0,
      },
    },
  };

  const selectedProductData = products.find(p => p.id === selectedProduct);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Electronics Inventory Demand Forecasting MVP</h1>
        
        <div className="dashboard">
          <div className="controls">
            <div className="product-selector">
              <label htmlFor="product-select">Select Product:</label>
              <select 
                id="product-select"
                value={selectedProduct} 
                onChange={(e) => setSelectedProduct(e.target.value)}
              >
                {products.map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.category})
                  </option>
                ))}
              </select>
            </div>
            
            {selectedProductData && (
              <div className="product-info">
                <h3>Current Stock: {selectedProductData.current_stock} units</h3>
              </div>
            )}
            
            <button 
              onClick={generateForecast} 
              disabled={loading || !selectedProduct}
              className="forecast-button"
            >
              {loading ? 'Generating Forecast...' : 'Generate 30-Day Forecast'}
            </button>
          </div>

          {forecast.length > 0 && (
            <div className="forecast-results">
              <div className="chart-container">
                <Line data={chartData} options={chartOptions} />
              </div>
              
              <div className="forecast-summary">
                <h3>Forecast Summary</h3>
                <p>Total Predicted Demand (30 days): {forecast.reduce((sum, f) => sum + f.demand, 0)} units</p>
                <p>Average Daily Demand: {Math.round(forecast.reduce((sum, f) => sum + f.demand, 0) / forecast.length)} units</p>
                <p>Average Confidence: {Math.round(forecast.reduce((sum, f) => sum + f.confidence, 0) / forecast.length * 100)}%</p>
                
                {selectedProductData && (
                  <div className="stock-alert">
                    {selectedProductData.current_stock < forecast.reduce((sum, f) => sum + f.demand, 0) ? (
                      <div className="alert low-stock">
                        ⚠️ Low Stock Alert: Current stock may not meet predicted demand
                      </div>
                    ) : (
                      <div className="alert sufficient-stock">
                        ✅ Stock Level: Sufficient for predicted demand
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}

export default App;
