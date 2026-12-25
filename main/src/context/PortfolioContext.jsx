import React, { createContext, useCallback, useEffect, useState } from 'react';
import { getBackendUrl } from '../components/ChatbotPage';

export const EMPTY_PORTFOLIO = {
  header: {
    name: 'Ayush Kumar',
    title: 'ML Engineer',
    badges: ['Open to Work', 'Interview Ready'],
    headline: '',
    skillsLine: '',
    email: 'ayushkumar47834@gmail.com',
    phone: '+91-8318530390',
    socials: {
      linkedin: 'https://www.linkedin.com/in/ayushhhhhh/',
      github: 'https://github.com/ayush1k',
      x: 'https://x.com/http_ayush',
      instagram: 'https://instagram.com/http_ayush',
    },
  },
  about: {
    paragraphs: [],
    cards: [],
  },
  experience: [],
  projects: [],
  skills: [],
  education: [],
  certificates: [],
};

export const PortfolioContext = createContext({
  portfolio: EMPTY_PORTFOLIO,
  loading: true,
  error: null,
  refreshPortfolio: async () => {},
  setPortfolio: () => {},
});

export const PortfolioProvider = ({ children }) => {
  const [portfolio, setPortfolio] = useState(EMPTY_PORTFOLIO);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshPortfolio = useCallback(async () => {
    try {
      setError(null);
      const url = getBackendUrl();
      const response = await fetch(`${url}/api/portfolio`, {
        method: 'GET',
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error(`Failed to load portfolio (${response.status})`);
      }
      const data = await response.json();
      setPortfolio(data);
    } catch (err) {
      console.warn('Portfolio fetch error:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  return (
    <PortfolioContext.Provider
      value={{ portfolio, loading, error, refreshPortfolio, setPortfolio }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};
