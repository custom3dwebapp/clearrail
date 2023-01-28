import React from "react";
import CanvasConfigurator from "../components/CanvasConfigurator";
import { AppViewProvider } from "../components/Context/sceneContext";

// Provider component
const GlobalProvider = () => {
  return (
    <div>
      <AppViewProvider>
        <CanvasConfigurator />
      </AppViewProvider>
    </div>
  );
};
export default GlobalProvider;
