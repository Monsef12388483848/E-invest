import { useEffect, useState } from "react";
import api from "../../api/axios";
import TopNav from "../../components/common/TopNav/TopNav";

export default function Transfers() {
  const [transactions, setTransactions] = useState([]);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchTransactions = async () => {
    try {
      const res = await api.get("/transfers/my_transactions");
      setTransactions(res.data);
    } catch (err) {
      console.error("Error fetching transactions:", err);
      setError("Failed to load transactions");
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!recipient || !amount) {
      setError("Please fill all fields");
      return;
    }
    
    if (parseFloat(amount) <= 0) {
      setError("Amount must be greater than 0");
      return;
    }
    
    setLoading(true);
    setError("");
    
    try {
      await api.post("/transfers", { recipient, amount: parseFloat(amount) });
      setRecipient("");
      setAmount("");
      fetchTransactions();
      alert("Transfer successful!");
    } catch (err) {
      console.error("Transfer error:", err);
      setError(err.response?.data?.message || "Transfer failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this transaction?")) return;
    
    try {
      await api.post("/transfers/delete_transaction", { id });
      fetchTransactions();
      alert("Transaction deleted successfully!");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete transaction");
    }
  };

  return (
    <div>
      <TopNav />
      <div className="container">
        <h2>Money Transfers</h2>
        
        {error && <div className="error-message" style={{ 
          color: "#dc2626", 
          padding: "10px", 
          backgroundColor: "#fef2f2", 
          borderRadius: "6px", 
          marginBottom: "15px" 
        }}>{error}</div>}
        
        <div className="card">
          <h3>Send Money</h3>
          <form onSubmit={handleSend} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <input
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="Recipient username"
              disabled={loading}
              style={{ padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db" }}
            />
            <input
              value={amount}
              type="number"
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount"
              min="0.01"
              step="0.01"
              disabled={loading}
              style={{ padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db" }}
            />
            <button type="submit" disabled={loading} style={{ padding: "10px", background: "#4f46e5", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>
              {loading ? "Processing..." : "Send Money"}
            </button>
          </form>
        </div>

        <div className="card">
          <h3>Transaction History</h3>
          {transactions.length === 0 ? (
            <p>No transactions yet.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead>
                  <tr>
                    <th>Recipient</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td>{t.recipient}</td>
                      <td>${parseFloat(t.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td>{new Date(t.transactionDate).toLocaleString()}</td>
                      <td>
                        <button 
                          onClick={() => handleDelete(t.id)}
                          className="logout-btn"
                          style={{padding: "5px 10px", fontSize: "14px", background: "#dc2626", color: "white", border: "none", borderRadius: "4px", cursor: "pointer"}}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
