import { Routes, Route, Navigate } from 'react-router';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Warmup from './Warmup.jsx';
import QuestionList from './pages/QuestionList.jsx';
import QuestionPage from './pages/QuestionPage.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <>
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/questions" replace />} />
          <Route path="/warmup" element={<Warmup />} />
          <Route path="/questions" element={<QuestionList />} />
          <Route path="/questions/:id" element={<QuestionPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
