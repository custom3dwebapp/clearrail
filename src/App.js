import Form from "./components/Form";
import Backend from "./components/Backend";
import { Routes, Route } from "react-router-dom";

function App() {
  return (
    <div className="App">
      <header className="App-header"></header>
      <Routes>
        <Route index element={<Form />} />
        <Route path="/dashboard" element={<Backend />} />
      </Routes>
    </div>
  );
}

export default App;
