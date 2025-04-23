import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import FAQ from "./pages/FAQ";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import CreateAccount from "./pages/CreateAccount";
import ClassManagement from "./pages/ClassManagement";
import './styles/App.css';

const App = () => {
  return (
    <Router>
      <div className="page-wrapper">
        <Navbar />
        <div className="content-wrap">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/faq" element={<FAQ />} />
            {/* <Route path="/contact" element={<Contact />} /> */}
            <Route path="/student-dashboard" element={<StudentDashboard />} />
            <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
            <Route path="/create-account" element={<CreateAccount />} />
            <Route path="/class-management" element={<ClassManagement />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
