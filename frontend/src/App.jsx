import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import Analyser from './pages/Analyser.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Avis from './pages/Avis.jsx';
import Monitoring from './pages/Monitoring.jsx';
import Catalogue from './pages/Catalogue.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Analyser />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="avis" element={<Avis />} />
        <Route path="monitoring" element={<Monitoring />} />
        <Route path="catalogue" element={<Catalogue />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
