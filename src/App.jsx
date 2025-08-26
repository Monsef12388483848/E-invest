import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Auth/Login/Login";
import Register from "./pages/Auth/Register/Register";
import Profile from "./pages/Profile/Profile";
import AddBalance from "./pages/AddBalance/AddBalance";
import Transfers from "./pages/Transfers/Transfers";
import PortfolioPage from "./pages/Portfolio/PortfolioPage";
import Dashboard from "./pages/Dashboard/Dashboard";
import MainPage from "./pages/MainPage";
import "./index.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/balance" element={<AddBalance />} />
        <Route path="/transfers" element={<Transfers />} />
        <Route path="/main" element={<MainPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;