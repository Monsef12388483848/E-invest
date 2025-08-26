import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import TopNav from "../../components/common/TopNav/TopNav";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Pie } from "react-chartjs-2";
import "./PortfolioPage.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const PortfolioPage = () => {
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [buyTicker, setBuyTicker] = useState("");
  const [buyAmount, setBuyAmount] = useState("");
  const [sellTicker, setSellTicker] = useState("");
  const [sellShares, setSellShares] = useState("");
  const [addBalanceAmount, setAddBalanceAmount] = useState("");
  const [userBalance, setUserBalance] = useState(0);

  const fetchPortfolio = async () => {
    try {
      const res = await api.get("/investments/portfolio");
      setPortfolio(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching portfolio:", err);
      setError("Failed to fetch portfolio data");
      setLoading(false);
    }
  };

  const fetchUserBalance = async () => {
    try {
      const res = await api.get("/users/user_profile");
      setUserBalance(res.data.balance || 0);
    } catch (err) {
      console.error("Error fetching user balance:", err);
    }
  };

  useEffect(() => {
    fetchPortfolio();
    fetchUserBalance();
  }, []);

  const handleBuy = async (e) => {
    e.preventDefault();
    if (!buyTicker || !buyAmount) return alert("Please fill both fields");
    try {
      await api.post(`/investments/invest/buy?ticker=${buyTicker}&amountUsd=${buyAmount}`);
      fetchPortfolio();
      fetchUserBalance();
      setBuyTicker("");
      setBuyAmount("");
      alert("Bought successfully!");
    } catch (err) {
      console.error(err);
      alert("Error buying shares: " + (err.response?.data?.message || err.message));
    }
  };

  const handleSell = async (e) => {
    e.preventDefault();
    if (!sellTicker || !sellShares) return alert("Please fill both fields");
    try {
      await api.post(`/investments/invest/sell?ticker=${sellTicker}&sharesToSell=${sellShares}`);
      fetchPortfolio();
      fetchUserBalance();
      setSellTicker("");
      setSellShares("");
      alert("Sold successfully!");
    } catch (err) {
      console.error(err);
      alert("Error selling shares: " + (err.response?.data?.message || err.message));
    }
  };

  const handleAddBalance = async (e) => {
    e.preventDefault();
    if (!addBalanceAmount || addBalanceAmount <= 0) return alert("Please enter a valid amount");

    try {
      await api.post("/users/add_balance", null, {
        params: { amount: addBalanceAmount }
      });
      fetchUserBalance();
      setAddBalanceAmount("");
      alert("Balance added successfully!");
    } catch (err) {
      console.error(err);
      alert("Error adding balance: " + (err.response?.data?.message || err.message));
    }
  };

  if (loading) return (
    <div>
      <TopNav />
      <div className="container">
        <div className="loading">Loading portfolio...</div>
      </div>
    </div>
  );

  if (error) return (
    <div>
      <TopNav />
      <div className="container">
        <div className="error">{error}</div>
      </div>
    </div>
  );

  const totalInvested = portfolio.reduce((sum, inv) => sum + (inv.amountUsd || 0), 0);
  const totalProfit = portfolio.reduce((sum, inv) => sum + (inv.profit || 0), 0);

  const lineChartData = {
    labels: portfolio.map((inv) => inv.tickerSymbol),
    datasets: [
      {
        label: "Profit (USD)",
        data: portfolio.map((inv) => inv.profit ?? 0),
        fill: false,
        borderColor: "rgb(75, 192, 192)",
        tension: 0.1,
      },
    ],
  };

  const pieChartData = {
    labels: portfolio.map((inv) => inv.tickerSymbol),
    datasets: [
      {
        label: "Investment Distribution",
        data: portfolio.map((inv) => inv.amountUsd ?? 0),
        backgroundColor: [
          "#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", 
          "#9966FF", "#FF9F40", "#8AC926", "#1982C4", 
          "#6A4C93", "#F15BB5"
        ],
      },
    ],
  };

  return (
    <div>
      <TopNav />
      <div className="container">
        <h1>My Portfolio</h1>
        
        <div className="card">
          <h3>Current Balance</h3>
          <p className="balance">${userBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>

        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", marginBottom: "20px" }}>
          <div className="card" style={{ flex: "1", minWidth: "300px" }}>
            <h3>Total Invested</h3>
            <p>${totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          
          <div className="card" style={{ flex: "1", minWidth: "300px" }}>
            <h3>Total Profit/Loss</h3>
            <p style={{ color: totalProfit >= 0 ? "#16a34a" : "#dc2626" }}>
              ${totalProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
          {/* Holdings Table */}
          <div className="card" style={{ flex: "2", minWidth: "300px" }}>
            <h2>Holdings</h2>
            {portfolio.length === 0 ? (
              <p>No investments yet.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table>
                  <thead>
                    <tr>
                      <th>Ticker</th>
                      <th>Shares</th>
                      <th>Amount USD</th>
                      <th>Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolio.map((inv) => (
                      <tr key={inv.id}>
                        <td>{inv.tickerSymbol}</td>
                        <td>{(inv.sharesPurchased ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td>${(inv.amountUsd ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td style={{ color: (inv.profit ?? 0) >= 0 ? "#16a34a" : "#dc2626" }}>
                          ${(inv.profit ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Buy/Sell Forms */}
          <div className="card" style={{ flex: "1", minWidth: "300px" }}>
            <h2>Add Balance</h2>
            <form onSubmit={handleAddBalance} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <input
                type="number"
                placeholder="Amount USD"
                value={addBalanceAmount}
                onChange={(e) => setAddBalanceAmount(e.target.value)}
                min="0.01"
                step="0.01"
                style={{ padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db" }}
              />
              <button type="submit" style={{ padding: "10px", background: "#4f46e5", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>
                Add Balance
              </button>
            </form>

            <h2 style={{ marginTop: "20px" }}>Quick Buy</h2>
            <form onSubmit={handleBuy} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <input 
                type="text" 
                placeholder="Ticker" 
                value={buyTicker} 
                onChange={(e) => setBuyTicker(e.target.value)} 
                style={{ padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db" }}
              />
              <input 
                type="number" 
                placeholder="Amount USD" 
                value={buyAmount} 
                onChange={(e) => setBuyAmount(e.target.value)}
                min="0.01"
                step="0.01"
                style={{ padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db" }}
              />
              <button type="submit" style={{ padding: "10px", background: "#4f46e5", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>
                Buy
              </button>
            </form>

            <h2 style={{ marginTop: "20px" }}>Quick Sell</h2>
            <form onSubmit={handleSell} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <input 
                type="text" 
                placeholder="Ticker" 
                value={sellTicker} 
                onChange={(e) => setSellTicker(e.target.value)} 
                style={{ padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db" }}
              />
              <input 
                type="number" 
                placeholder="Shares to Sell" 
                value={sellShares} 
                onChange={(e) => setSellShares(e.target.value)}
                min="1"
                step="1"
                style={{ padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db" }}
              />
              <button type="submit" style={{ padding: "10px", background: "#4f46e5", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>
                Sell
              </button>
            </form>
          </div>
        </div>

        {/* Charts */}
        {portfolio.length > 0 && (
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", marginTop: "20px" }}>
            <div className="card" style={{ flex: "1", minWidth: "300px" }}>
              <h2>Profit by Stock</h2>
              <Line data={lineChartData} options={{ responsive: true }} />
            </div>

            <div className="card" style={{ flex: "1", minWidth: "300px" }}>
              <h2>Portfolio Distribution</h2>
              <Pie data={pieChartData} options={{ responsive: true }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PortfolioPage;
