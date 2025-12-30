import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { IncomePage } from './pages/IncomePage';
import { InvestmentPage } from './pages/InvestmentPage';
import { Layout } from './components/Layout';

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return localStorage.getItem('theme') as 'light' | 'dark' || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <div className="App">
      <BrowserRouter>
        <Layout toggleTheme={toggleTheme} currentTheme={theme}>
          <Routes>
            <Route path="/" element={<IncomePage />} />
            <Route path="/income" element={<IncomePage />} />
            <Route path="/investment" element={<InvestmentPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </div>
  );
}

export default App;
