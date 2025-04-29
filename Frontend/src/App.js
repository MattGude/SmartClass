import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import About from "./pages/About";
import FAQ from "./pages/FAQ";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import CreateAccount from "./pages/CreateAccount";
import ClassManagement from "./pages/ClassManagement";
import LiveClass from "./pages/LiveClass";

const App = () => {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/faq" element={<FAQ />} />
        {/* <Route path="/contact" element={<Contact />} /> */}
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
        <Route path="/create-account" element={<CreateAccount />} />
        <Route path="/class-management" element={<ClassManagement />} />
        {/* <Route path="/live-class" element={<LiveClass />} /> */}
        <Route path="/live-class/:conversationId" element={<LiveClass  />} />
      </Routes>
    </Router>
  );
};

export default App;
