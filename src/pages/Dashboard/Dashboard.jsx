
import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import TopNav from "../../components/common/TopNav/TopNav";
import "./Dashboard.css";
const Dashboard = () => {
  const [portfolio, setPortfolio] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [userData, setUserData] = useState({});
  const [loading, setLoading] = useState(true);
  const [quickAction, setQuickAction] = useState({
    type: "BUY",
    ticker: "",
    amount: ""
  });

  const sampleCompanies = [
    { id: 1, tickerSymbol: "AAPL", name: "Apple Inc.", lastStockPrice: 175.34 },
    { id: 2, tickerSymbol: "MSFT", name: "Microsoft Corporation", lastStockPrice: 337.69 },
    { id: 3, tickerSymbol: "GOOGL", name: "Alphabet Inc.", lastStockPrice: 139.93 },
    { id: 4, tickerSymbol: "AMZN", name: "Amazon.com Inc.", lastStockPrice: 143.21 },
    { id: 5, tickerSymbol: "TSLA", name: "Tesla, Inc.", lastStockPrice: 248.42 },
    { id: 6, tickerSymbol: "META", name: "Meta Platforms, Inc.", lastStockPrice: 312.64 },
    { id: 7, tickerSymbol: "NFLX", name: "Netflix, Inc.", lastStockPrice: 485.90 },
    { id: 8, tickerSymbol: "NVDA", name: "NVIDIA Corporation", lastStockPrice: 431.10 }
  ];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [portfolioRes, companiesRes, userRes] = await Promise.all([
        api.get("/investments/portfolio"),
        api.get("/companies"),
        api.get("/users/user_profile")
      ]);
      
      setPortfolio(portfolioRes.data || []);
      setCompanies(companiesRes.data && companiesRes.data.length > 0 ? companiesRes.data : sampleCompanies);
      setUserData(userRes.data || {});
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setCompanies(sampleCompanies);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = async (e) => {
    e.preventDefault();
    if (!quickAction.ticker || !quickAction.amount) return;

    try {
      let endpoint = "";
      if (quickAction.type === "BUY") {
        endpoint = `/investments/invest/buy?ticker=${quickAction.ticker}&amountUsd=${quickAction.amount}`;
      } else {
        endpoint = `/investments/invest/sell?ticker=${quickAction.ticker}&sharesToSell=${quickAction.amount}`;
      }

      await api.post(endpoint);
      alert(`${quickAction.type} operation successful!`);
      setQuickAction({ type: "BUY", ticker: "", amount: "" });
      fetchDashboardData();
    } catch (error) {
      console.error("Operation failed:", error);
      alert(`Operation failed: ${error.response?.data?.message || error.message}`);
    }
  };

  if (loading) {
    return (
      <div>
        <TopNav />
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  const totalInvested = portfolio.reduce((sum, item) => sum + (item.amountUsd || 0), 0);
  const totalProfit = portfolio.reduce((sum, item) => sum + (item.profit || 0), 0);
  const totalValue = totalInvested + totalProfit;

  return (
    <div>
      <TopNav />
      
      <div className="dashboard-container">
        <h1>Dashboard - {userData.username}</h1>
        
        <div className="summary-cards">
          <div className="summary-card">
            <h3>Current Balance</h3>
            <p className="balance">${userData.balance?.toLocaleString() || "0.00"}</p>
          </div>
          
          <div className="summary-card">
            <h3>Total Investment</h3>
            <p>${totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          
          <div className="summary-card">
            <h3>Net Profit/Loss</h3>
            <p className={totalProfit >= 0 ? "positive" : "negative"}>
              ${totalProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          
          <div className="summary-card">
            <h3>Number of Companies</h3>
            <p>{portfolio.length}</p>
          </div>
        </div>

        <div className="quick-actions">
          <h2>Quick Trade</h2>
          <form onSubmit={handleQuickAction}>
            <select 
              value={quickAction.type} 
              onChange={(e) => setQuickAction({...quickAction, type: e.target.value})}
            >
              <option value="BUY">Buy</option>
              <option value="SELL">Sell</option>
            </select>
            
            <input
              type="text"
              placeholder="Stock Symbol"
              value={quickAction.ticker}
              onChange={(e) => setQuickAction({...quickAction, ticker: e.target.value.toUpperCase()})}
            />
            
            <input
              type="number"
              placeholder={quickAction.type === "BUY" ? "Amount in USD" : "Number of Shares"}
              value={quickAction.amount}
              onChange={(e) => setQuickAction({...quickAction, amount: e.target.value})}
              min="0.01"
              step={quickAction.type === "BUY" ? "0.01" : "1"}
            />
            
            <button type="submit">
              {quickAction.type === "BUY" ? "Buy" : "Sell"}
            </button>
          </form>
        </div>

        <div className="portfolio-section">
          <h2>Your Investment Portfolio</h2>
          {portfolio.length === 0 ? (
            <p>No investments yet. Start buying now!</p>
          ) : (
            <div className="portfolio-grid">
              {portfolio.map((item) => (
                <div key={item.id} className="portfolio-item">
                  <h3>{item.tickerSymbol}</h3>
                  <p>Shares: {item.sharesPurchased}</p>
                  <p>Value: ${item.amountUsd?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  <p className={item.profit >= 0 ? "positive" : "negative"}>
                    Profit: ${item.profit?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="companies-section">
          <h2>Companies Available for Investment</h2>
          <div className="companies-grid">
            {companies.map(company => (
              <div key={company.id} className="company-card">
                <h3>{company.tickerSymbol}</h3>
                <p>{company.name}</p>
                <p className="stock-price">
                  ${company.lastStockPrice?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <button 
                  onClick={() => setQuickAction({
                    type: "BUY",
                    ticker: company.tickerSymbol,
                    amount: ""
                  })}
                >
                  Buy
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
