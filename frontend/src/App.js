import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import BusRouteDashboard from "./components/bus-ui/BusRouteDashboard";
import { Toaster } from "sonner";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<BusRouteDashboard />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;
