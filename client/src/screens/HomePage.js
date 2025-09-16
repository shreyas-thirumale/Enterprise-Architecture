import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function HomePage() {
  const [showBanner, setShowBanner] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Fetch banner state on mount
  useEffect(() => {
    const fetchBanner = async () => {
      setError('');
      try {
        const res = await fetch('http://localhost:4000/banner');
        if (!res.ok) throw new Error('Failed to fetch banner state');
        const data = await res.json();
        setShowBanner(data.visible);
      } catch (err) {
        setError(err.message || 'Error fetching banner state');
      }
    };
    fetchBanner();
  }, []);

  // Toggle banner visibility
  const toggleBanner = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('http://localhost:4000/banner/toggle', {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Failed to toggle banner');
      const data = await res.json();
      setShowBanner(data.visible);
    } catch (err) {
      setError(err.message || 'Error toggling banner');
    } finally {
      setLoading(false);
    }
  };

  const handleGoToNotes = () => {
    navigate('/notes');
  };

  return (
    <div style={{ padding: 32, textAlign: 'center' }}>
      {showBanner && (
        <div style={{ marginBottom: 24 }}>
          <strong>Welcome to XYZ page</strong>
        </div>
      )}
      <button onClick={toggleBanner} disabled={loading}>
        {showBanner ? 'Hide Banner' : 'Show Banner'}
      </button>
      <h1>Welcome to the Home Page!</h1>
      <button
        onClick={handleGoToNotes}
        style={{ marginTop: 24, padding: '10px 24px', fontSize: 16 }}
      >
        Go to Notes
      </button>
      {error && (
        <div style={{ color: 'red', marginTop: 16 }}>{error}</div>
      )}
    </div>
  );
}

export default HomePage;