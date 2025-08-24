import React, { useEffect, useRef, useState } from 'react';
import './CitizenTypeSelect.css';
import { MapContainer, TileLayer, Marker, CircleMarker, Popup, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Doughnut, Bar, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip as ChartTooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
} from 'chart.js';
import BlockchainPopup from './BlockchainPopup.jsx';

ChartJS.register(
  ArcElement, ChartTooltip, Legend, CategoryScale, LinearScale, BarElement, Title,
  RadialLinearScale, PointElement, LineElement, Filler
);

const ResultCard = ({ result, imageURL, onGetReward }) => {
  const canvasRef = useRef(null);
  const [dirtinessPoints, setDirtinessPoints] = useState([]);
  const [isMapDataLoading, setIsMapDataLoading] = useState(true);

  const getScoreColor = (score) => {
    if (score > 0.8) return 'red';
    if (score > 0.6) return 'orange';
    return 'green';
  };

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/dirtiness-points')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setDirtinessPoints(data);
        setIsMapDataLoading(false);
      })
      .catch(() => setIsMapDataLoading(false));
  }, []);

  useEffect(() => {
    if (result?.result_image_url && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
      };
      img.src = `http://127.0.0.1:8000${result.result_image_url}`;
    }
  }, [result]);

  if (!result) return <div className="card"><p>Awaiting prediction results...</p></div>;

  const chennaiPosition = [13.0827, 80.2707];
  const userPosition = result.lat ? [parseFloat(result.lat), parseFloat(result.lng)] : chennaiPosition;

  const suggestions = [];
  let potentialBaseReward = result.base_reward || 0;
  let potentialCleanlinessBonus = result.cleanliness_bonus || 0;

  const maxDirtinessPoint = dirtinessPoints.reduce(
    (max, p) => (p.score > max.score ? p : max),
    { score: 0, lat: 0, lng: 0, name: 'an unknown area' }
  );

  if (result.trash_type && result.trash_type.toLowerCase() !== 'recyclable') {
    potentialBaseReward = 2 * (result.detections?.length || 1);
    suggestions.push(
      <>
        <strong>Focus on Recyclables:</strong> You submitted "Trash." Try to find recyclable items like plastic bottles or paper to more than double your base reward!
      </>
    );
  } else {
    suggestions.push(
      <>
        <strong>Great job submitting recyclables!</strong> To earn even more, try submitting a larger volume of items in a single go.
      </>
    );
  }

  if (maxDirtinessPoint.score > (result.cleanliness_score || 0)) {
    potentialCleanlinessBonus = potentialBaseReward * maxDirtinessPoint.score;
    suggestions.push(
      <>
        <strong>Find a Dirtier Area:</strong> Your current area has a cleanliness score of <strong>{(result.cleanliness_score || 0).toFixed(2)}</strong>. You could earn a larger bonus by making a submission in an area like <strong>{maxDirtinessPoint.name}</strong>, which has a score of <strong>{maxDirtinessPoint.score.toFixed(2)}</strong>.
      </>
    );
  }

  const totalPotentialReward = potentialBaseReward + potentialCleanlinessBonus;
  const rewardType = (result.reward && result.reward.includes('Tax Credit')) ? 'Tax Credit' : 'Ration Subsidy';

  /* ---------- Chart data & options with readable colors ---------- */
  const commonLegend = { position: 'top', labels: { color: '#212529', font: { size: 14 } } };

  const commonChartOptions = { responsive: true, plugins: { legend: commonLegend } };
  const currentChartData = {
    labels: ['Base Reward', 'Cleanliness Bonus'],
    datasets: [{
      data: [result.base_reward || 0, result.cleanliness_bonus || 0],
      backgroundColor: ['#36A2EB', '#FF6384'],
      borderColor: '#ffffff',
      borderWidth: 2
    }],
  };
  const potentialChartData = {
    labels: ['Base Reward', 'Cleanliness Bonus'],
    datasets: [{
      data: [potentialBaseReward, Number(potentialCleanlinessBonus.toFixed(2))],
      backgroundColor: ['#4BC0C0', '#FF9F40'],
      borderColor: '#ffffff',
      borderWidth: 2
    }],
  };

  const detectedCounts = (result.detections || []).reduce((acc, det) => {
    const name = det.class_name || 'unknown';
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});
  const barChartData = {
    labels: Object.keys(detectedCounts),
    datasets: [{
      label: 'Count of Detected Items',
      data: Object.values(detectedCounts),
      backgroundColor: '#36A2EB',
      borderColor: '#1f5f8b',
      borderWidth: 1,
    }],
  };
  const barOptions = {
    plugins: { legend: commonLegend },
    scales: {
      x: { ticks: { color: '#212529' }, grid: { color: 'rgba(0,0,0,0.08)' } },
      y: { ticks: { color: '#212529' }, grid: { color: 'rgba(0,0,0,0.08)' }, beginAtZero: true }
    }
  };

  const radarChartData = {
    labels: ['Cleanliness Impact', 'Volume', 'Recyclable Quality'],
    datasets: [{
      label: 'Your Submission Score',
      data: [
        result.cleanliness_score || 0,
        Math.min(1, (result.detections?.length || 0) / 10),
        (result.trash_type === 'Recyclable' ? 1 : 0.2),
      ],
      backgroundColor: 'rgba(54, 162, 235, 0.3)',
      borderColor: '#36A2EB',
      borderWidth: 2,
      pointBackgroundColor: '#FF6384'
    }],
  };
  const radarOptions = {
    plugins: { legend: commonLegend },
    scales: {
      r: {
        angleLines: { color: 'rgba(0,0,0,0.08)' },
        grid: { color: 'rgba(0,0,0,0.08)' },
        pointLabels: { color: '#212529' },
        ticks: { color: '#212529' }
      }
    }
  };
  /* ---------------------------------------------------------------- */

  return (
    <div style={{ color: 'white', width: '100%', maxWidth: '1200px' }}>
      <h2 style={{ color: 'white' }}>Classification Complete</h2>

     {result.weight && (
        <div style={{ marginBottom: '20px', fontSize: '1.2rem', fontWeight: '500' }}>
          Estimated Weight Submitted: <strong>{result.weight} kg</strong>
        </div> /*Whatever weight is entered/calculated will show up here */
     )}

      <div style={{ marginBottom: '30px' }}>
        <button
          onClick={onGetReward}
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white', border: 'none', padding: '15px 30px',
            borderRadius: '25px', fontSize: '1.2rem', fontWeight: '600',
            cursor: 'pointer', boxShadow: '0 10px 20px rgba(0,0,0, 0.2)'
          }}
        >
          🚀 Deploy New Contract & Get Reward
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap', alignItems: 'flex-start', marginBottom: '30px' }}>
        <div className="card" style={{ flex: 1, minWidth: '300px' }}>
          <h3>Detected Items</h3>
          <canvas ref={canvasRef} style={{ width: '100%', border: '1px solid #555', backgroundColor: '#e0e0e0' }} />
        </div>
        <div className="card" style={{ flex: 1, minWidth: '300px' }}>
          <h3>Location & Cleanliness Map</h3>
          {isMapDataLoading ? (
            <p>Loading map data...</p>
          ) : (
            <MapContainer center={userPosition} zoom={11} style={{ height: '400px', width: '100%', borderRadius: '8px' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
              {dirtinessPoints.map(point => (
                <CircleMarker
                  key={`${point.lat}-${point.lng}`}
                  center={[point.lat, point.lng]}
                  radius={20}
                  pathOptions={{ color: getScoreColor(point.score || 0), fillColor: getScoreColor(point.score || 0), fillOpacity: 0.5 }}
                >
                  <Tooltip permanent direction="center" className="dirtiness-tooltip">
                    {(point.score || 0).toFixed(2)}
                  </Tooltip>
                </CircleMarker>
              ))}
              {result.lat && <Marker position={userPosition}><Popup>Your Location</Popup></Marker>}
            </MapContainer>
          )}
        </div>
      </div>

      {/* 🔒 Forced visible bordered suggestion box (inline styles win any conflicts) */}
      <div
        className="suggestion-card"
        style={{
          backgroundColor: '#ffffff',
          color: '#212529',
          padding: '24px 28px',
          borderRadius: '16px',
          border: '3px solid #0d6efd',
          boxShadow: '0 10px 24px rgba(13,110,253,0.18)',
          maxWidth: '900px',
          margin: '30px auto'
        }}
      >
        <h3 style={{ margin: '0 0 12px 0', color: '#0d6efd', fontWeight: 700, textAlign: 'center' }}>
          💡 How to Maximize Your Reward
        </h3>
        <ul style={{ margin: 0, paddingLeft: '1.25rem', listStyle: 'disc outside' }}>
          {suggestions.map((tip, index) => (
            <li key={index} style={{ marginBottom: '10px', lineHeight: 1.55 }}>{tip}</li>
          ))}
        </ul>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginTop: '30px' }}>
        <div className="card light">
          <h4>Your Reward Breakdown</h4>
          <Doughnut options={commonChartOptions} data={currentChartData} />
          <h3 style={{ marginTop: '15px', color: '#212529' }}>Total: {result.reward || '₹0'}</h3>
        </div>
        <div className="card light">
          <h4>Potential Reward Breakdown</h4>
          <Doughnut options={commonChartOptions} data={potentialChartData} />
          <h3 style={{ marginTop: '15px', color: '#212529' }}>
            {`Potential Total: ₹${(totalPotentialReward || 0).toFixed(2)} ${rewardType}`}
          </h3>
        </div>
        <div className="card light">
          <h4>Detected Item Count</h4>
          <Bar data={barChartData} options={barOptions} />
        </div>
        <div className="card light">
          <h4>Your Submission Score</h4>
          <Radar data={radarChartData} options={radarOptions} />
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
