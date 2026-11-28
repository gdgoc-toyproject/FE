
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Home from './pages/Home';
import Interest from './pages/Interest';
import Survey from './pages/Survey';
import Result from './pages/Result';
import Recommendation from './pages/Recommendation';
import CourseDetail from './pages/CourseDetail';
import NotFound from './pages/NotFound';

import Layout from './components/layout/Layout';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/interest" element={<Interest />} />
          <Route path="/survey" element={<Survey />} />
          <Route path="/result" element={<Result />} />
          <Route path="/recommendation" element={<Recommendation />} />
          <Route path="/course/:id" element={<CourseDetail />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
