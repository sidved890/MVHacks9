import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import SARDataPage from "./pages/SARDataPage";
import CSVDataPage from "./pages/CSVDataPage";
import BibliographyPage from "./pages/BibliographyPage";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="sar-data" element={<SARDataPage />} />
          <Route path="csv-data" element={<CSVDataPage />} />
          <Route path="bibliography" element={<BibliographyPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
