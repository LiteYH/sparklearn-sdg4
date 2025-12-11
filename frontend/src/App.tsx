import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Lesson from "./pages/Lesson";
import Quiz from "./pages/Quiz";
import CustomQuiz from "./pages/CustomQuiz";
import GenerateQuiz from "./pages/GenerateQuiz";
import TakeQuiz from "./pages/TakeQuiz";
import QuizResult from "./pages/QuizResult";
import Feedback from "./pages/Feedback";
import Chat from "./pages/Chat";
import Progress from "./pages/Progress";
import NotFound from "./pages/NotFound";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import SSOCallback from "./pages/SSOCallback";
import ProtectedRoute from "./components/ProtectedRoute";
import TextCursor from "./components/TextCursor";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <TextCursor 
        spacing={80}
        followMouseDirection={true}
        randomFloat={true}
        exitDuration={0.3}
        removalInterval={20}
        maxPoints={10}
      />
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Index />} />
          <Route path="/:lang" element={<Index />} />
          
          {/* Auth Routes */}
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/sign-up" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/sso-callback" element={<SSOCallback />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/lesson/:id" element={<ProtectedRoute><Lesson /></ProtectedRoute>} />
          <Route path="/quiz/:id" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
          <Route path="/custom-quiz" element={<ProtectedRoute><CustomQuiz /></ProtectedRoute>} />
          <Route path="/generate-quiz" element={<ProtectedRoute><GenerateQuiz /></ProtectedRoute>} />
          <Route path="/quiz/generated/:quizId" element={<ProtectedRoute><TakeQuiz /></ProtectedRoute>} />
          <Route path="/quiz/result/:quizId" element={<ProtectedRoute><QuizResult /></ProtectedRoute>} />
          <Route path="/feedback/:id" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
          <Route path="/progress" element={<ProtectedRoute><Progress /></ProtectedRoute>} />
          {/* Protected Routes with Language Prefix */}
          <Route path="/:lang/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/:lang/lesson/:id" element={<ProtectedRoute><Lesson /></ProtectedRoute>} />
          <Route path="/:lang/quiz/:id" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
          <Route path="/:lang/custom-quiz" element={<ProtectedRoute><CustomQuiz /></ProtectedRoute>} />
          <Route path="/:lang/generate-quiz" element={<ProtectedRoute><GenerateQuiz /></ProtectedRoute>} />
          <Route path="/:lang/quiz/generated/:quizId" element={<ProtectedRoute><TakeQuiz /></ProtectedRoute>} />
          <Route path="/:lang/quiz/result/:quizId" element={<ProtectedRoute><QuizResult /></ProtectedRoute>} />
          <Route path="/:lang/feedback/:id" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
          <Route path="/:lang/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
          <Route path="/:lang/progress" element={<ProtectedRoute><Progress /></ProtectedRoute>} />
          
          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
