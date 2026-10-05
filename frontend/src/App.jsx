import { Route, Routes } from 'react-router-dom';
import Catalogue from './pages/Catalogue.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Catalogue />} />
    </Routes>
  );
}
