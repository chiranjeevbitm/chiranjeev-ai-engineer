import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import App from "./App";
import { ModeProvider } from "./context/ModeContext";
import "./fonts.css";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ModeProvider>
        {/* Nothing slides for people who ask their device for less motion. */}
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </ModeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
