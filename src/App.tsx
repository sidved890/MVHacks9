import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import AboutPage from "./pages/AboutPage";
import NavigatorPage from "./pages/NavigatorPage";
import HomePage from "./pages/HomePage";
import SARDataPage from "./pages/SARDataPage";
import CSVDataPage from "./pages/CSVDataPage";
import BibliographyPage from "./pages/BibliographyPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="navigator" element={<NavigatorPage />} />
          <Route path="sar-data" element={<SARDataPage />} />
          <Route path="csv-data" element={<CSVDataPage />} />
          <Route path="bibliography" element={<BibliographyPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
