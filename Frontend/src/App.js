import React, {useEffect} from "react";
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
import Settings from "./pages/Settings";
import './styles/Design.css';
import './styles/App.css';
import StudentCourseView from "./pages/StudentCourseView";
import TeacherCourseView from "./pages/TeacherCourseView";
import LiveClass from "./pages/LiveClass";
import QuizCreation from "./pages/QuizCreation"
import QuizEdit from "./pages/QuizEdit";
import QuizView from "./pages/QuizView";
import QuizTaking from "./pages/QuizTaking";
import QuizResults from "./pages/QuizResults";
import {apiFetch} from "./utils/apiFetch";

const App = () => {

  useEffect(() => {
    (async () => {
      try {
        await apiFetch("/api/auth/me")
      } catch {

      }
    })();
  }, []);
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
            <Route path="/class/:courseId" element={<StudentCourseView />} />
            <Route path="/manage/:courseId" element={<TeacherCourseView />} />

            <Route path="/student-dashboard" element={<StudentDashboard />} />
            <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
            <Route path="/create-account" element={<CreateAccount />} />
            <Route path="/class-management" element={<ClassManagement />} />
            <Route path="/settings" element={<Settings />} />
            {/* <Route path="/live-class" element={<LiveClass />} /> */}
            <Route path="/class/:courseId/live-chat/:conversationId" element={<LiveClass  />} />
            <Route path="/manage/:courseId/live-chat/:conversationId" element={<LiveClass  />} />


            <Route path="/QuizCreation" element={<QuizCreation />} />
            <Route path="/quiz/edit/:quizId" element={<QuizEdit />} />
            <Route path="/quiz/view/:quizId" element={<QuizView />} />
            <Route path="/quiz/take/:quizId/:userId" element={<QuizTaking />} />
            <Route path="/quiz/results/:attemptId" element={<QuizResults />} />

      </Routes>
        </div>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
