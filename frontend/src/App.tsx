import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/home/Home';
import SignIn from './pages/signin/SignIn';
import Register from './pages/reg/Register';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/reg" element={<Register />} />
      </Routes>
    </Router>
  );
}

export default App;