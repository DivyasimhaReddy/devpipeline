
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Calculator from "./Calculator";

function Home() {
  return <h2>Welcome to Calculator</h2>;
}


function App() {
  return (
    <div style={{ minHeight: "100vh", padding: "20px", textAlign: "center" }}>
      <h1 style={{ color: "#ffffff" }}>Welcome to Calculator</h1>
      <Calculator />
    </div>
  );
}

export default App;
