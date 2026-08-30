import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Replay from "./pages/Replay";
import LiveScan from "./pages/LiveScan";
import Report from "./pages/Report";

export default function App() {
  return (
    <div className="crt min-h-screen bg-base text-slate-200">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/replay" element={<Replay />} />
        <Route path="/scan" element={<LiveScan />} />
        <Route path="/report" element={<Report />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
