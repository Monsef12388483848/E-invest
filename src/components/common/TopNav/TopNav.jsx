import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../api/axios";
import "../../../index.css";

const TopNav = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [cashBalance, setCashBalance] = useState(0);
  const [portfolioSummary, setPortfolioSummary] = useState({
    cashBalance: 0,
    totalValue: 0,
    profit: 0,
    profitPercentage: 0,
  });

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const res = await api.get("/users/user_profile");
        setUsername(res.data.username);
        const balance = res.data.balance || 0;
        setCashBalance(balance);
      } catch (err) {
        console.error("Failed to fetch user profile", err);
      }
    };

    const fetchPortfolioSummary = async () => {
      try {
        const res = await api.get("/portfolio/my-portfolio/summary");
        setPortfolioSummary(res.data);
      } catch (err) {
        console.error("Failed to fetch portfolio summary", err);
      }
    };

    fetchUserProfile();
    fetchPortfolioSummary();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    navigate("/login");
  };

  const { profit, profitPercentage } = portfolioSummary;

  return (
    <nav className="topnav">
      <div className="left-section">
        <img 
          style={{width: "70px", height: "40px", objectFit: "contain"}} 
          src="https://www.efinance.com.eg/wp-content/uploads/2022/06/e-finance-logo-2.jpg" 
          alt="e-finance logo"
        />
        <h1 style={{marginTop: "15px", cursor: "pointer", color: "#4f46e5"}} onClick={() => navigate("/dashboard")}>
          Invest
        </h1>
        <div className="nav-links">
          <button onClick={() => navigate("/dashboard")}>Dashboard</button>
          <button onClick={() => navigate("/portfolio")}>Portfolio</button>
          <button onClick={() => navigate("/transfers")}>Transfers</button>
          <button onClick={() => navigate("/profile")}>Profile</button>
        </div>
      </div>

      <div className="right-section">
        {username && (
          <span className="username">
            Hello, <span style={{"fontWeight": "bold"}}>{username}</span>
          </span>
        )}

        <span className={`profit ${profit >= 0 ? "positive" : "negative"}`}>
          Cash: ${cashBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} 
          | Profit: ${profit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} 
          ({profitPercentage.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%)
        </span>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
};

export default TopNav;
