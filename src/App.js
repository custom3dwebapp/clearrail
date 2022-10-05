import Form from "./components/Form";
import Backend from "./components/Backend";
import { Routes, Route } from "react-router-dom";
import CustomQuote from "./components/CustomQuote";

function App() {
  return (
    <div className="App">
      <header className="App-header"></header>
      <Routes>
        <Route index element={<Form />} />
        <Route path="/dashboard" element={<Backend />} />
        <Route path="/dashboard/custom" element={<CustomQuote />} />
      </Routes>
    </div>
  );
}

export default App;
