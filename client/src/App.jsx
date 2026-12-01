import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ComplaintsPage from "./pages/ComplaintsPage.jsx";
import AddComplaintPage from "./pages/AddComplaintPage.jsx";
import ComplaintDetailPage from "./pages/ComplaintDetailPage.jsx";
import EditComplaintPage from "./pages/EditComplaintPage.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<ComplaintsPage />} />
          <Route path="/complaints" element={<ComplaintsPage />} />
          <Route path="/complaints/new" element={<AddComplaintPage />} />
          <Route path="/complaints/:id" element={<ComplaintDetailPage />} />
          <Route path="/complaints/:id/edit" element={<EditComplaintPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
