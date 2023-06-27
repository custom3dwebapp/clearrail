import Form from "./components/Form";
import Backend from "./components/Backend";
import { Routes, Route } from "react-router-dom";
import CustomQuote from "./components/CustomQuote";
import CanvasConfigurator from "./components/CanvasConfigurator";
import GlobalProvider from "./context/GlobalState";

function App() {
  return (
    <div className="App">
      <header className="App-header"></header>
      <Routes>
        <Route index element={<GlobalProvider />} />
        <Route path="/dashboard" element={<Backend />} />
        <Route path="/CanvasConfigurator" element={<GlobalProvider />} />
        <Route path="/dashboard/custom" element={<CustomQuote />} />
      </Routes>
    </div>
  );
}

export default App;
