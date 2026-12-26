import { useState, useEffect } from "react";

function Calculator() {
  const [num1, setNum1] = useState("");
  const [num2, setNum2] = useState("");
  const [operator, setOperator] = useState("+");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch saved calculations from MongoDB
  const fetchHistory = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/history");
      const data = await res.json();
      if (Array.isArray(data)) setHistory(data);
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleCalculate = async (e) => {
    e.preventDefault();
    if (num1 === "" || num2 === "") return;

    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          num1: Number(num1),
          num2: Number(num2),
          operator,
        }),
      });

      const data = await response.json();
      setResult(data.result);
      fetchHistory(); // Refresh history list from MongoDB
    } catch (error) {
      console.error("Error calculating:", error);
      setResult("Backend connection error");
    } finally {
      setLoading(false);
    }
  };

  const operatorColors = {
    "+": "#ff6b6b",
    "-": "#4ecdc4",
    "*": "#ffe66d",
    "/": "#a29bfe",
  };

  return (
    <div
      style={{
        maxWidth: "420px",
        margin: "30px auto",
        padding: "28px",
        borderRadius: "20px",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        boxShadow: "0 15px 35px rgba(0, 0, 0, 0.4)",
        color: "#ffffff",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h2 style={{ textAlign: "center", marginTop: 0, marginBottom: "20px" }}>
        ✨ Neon Calculator
      </h2>

      <form onSubmit={handleCalculate} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <input
          type="number"
          step="any"
          placeholder="Enter first number"
          value={num1}
          onChange={(e) => setNum1(e.target.value)}
          required
          style={{
            padding: "14px",
            borderRadius: "12px",
            border: "none",
            fontSize: "16px",
            backgroundColor: "#ffffff",
            color: "#1e1e2f",
            fontWeight: "600",
          }}
        />

        {/* Colorful Operator Buttons */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px" }}>
          {["+", "-", "*", "/"].map((op) => (
            <button
              key={op}
              type="button"
              onClick={() => setOperator(op)}
              style={{
                padding: "12px",
                fontSize: "20px",
                fontWeight: "bold",
                borderRadius: "12px",
                border: operator === op ? "3px solid #ffffff" : "none",
                backgroundColor: operatorColors[op],
                color: "#1e1e2f",
                cursor: "pointer",
                transform: operator === op ? "scale(1.06)" : "scale(1)",
                transition: "all 0.15s ease",
              }}
            >
              {op === "*" ? "×" : op === "/" ? "÷" : op}
            </button>
          ))}
        </div>

        <input
          type="number"
          step="any"
          placeholder="Enter second number"
          value={num2}
          onChange={(e) => setNum2(e.target.value)}
          required
          style={{
            padding: "14px",
            borderRadius: "12px",
            border: "none",
            fontSize: "16px",
            backgroundColor: "#ffffff",
            color: "#1e1e2f",
            fontWeight: "600",
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "14px",
            borderRadius: "12px",
            border: "none",
            fontSize: "18px",
            fontWeight: "bold",
            background: "linear-gradient(90deg, #ff8a00, #e52e71)",
            color: "#ffffff",
            cursor: "pointer",
            boxShadow: "0 4px 15px rgba(229, 46, 113, 0.4)",
          }}
        >
          {loading ? "Calculating..." : "Calculate & Save"}
        </button>
      </form>

      {/* Result Display */}
      {result !== null && (
        <div
          style={{
            marginTop: "20px",
            padding: "16px",
            borderRadius: "12px",
            backgroundColor: "rgba(255, 255, 255, 0.18)",
            textAlign: "center",
            fontSize: "22px",
            fontWeight: "bold",
          }}
        >
          Result: <span style={{ color: "#ffe66d" }}>{result}</span>
        </div>
      )}

      {/* MongoDB History List */}
      {history.length > 0 && (
        <div style={{ marginTop: "24px" }}>
          <h4 style={{ marginBottom: "10px", borderBottom: "1px solid rgba(255,255,255,0.3)", paddingBottom: "6px" }}>
            Saved History (MongoDB)
          </h4>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, maxHeight: "150px", overflowY: "auto" }}>
            {history.map((item) => (
              <li
                key={item._id}
                style={{
                  backgroundColor: "rgba(0, 0, 0, 0.25)",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  marginBottom: "6px",
                  fontSize: "14px",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>
                  {item.num1} {item.operator} {item.num2}
                </span>
                <strong style={{ color: "#4ecdc4" }}>= {item.result}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default Calculator;
