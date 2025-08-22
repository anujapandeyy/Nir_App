import React, { useState, useRef } from 'react';

const UploadForm = ({ citizenType, onResult }) => {
  const [imageURL, setImageURL] = useState(null);
  const [fileToSend, setFileToSend] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const openCamera = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) videoRef.current.srcObject = stream;
        setIsCameraOpen(true);
      } catch (err) {
        setError('Could not access the camera. Please check permissions.');
      }
    } else {
      setError('Your browser does not support camera access.');
    }
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      
      canvas.toBlob(blob => {
        const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
        setFileToSend(file);
        setImageURL(URL.createObjectURL(file));
      }, 'image/jpeg');

      closeCamera();
    }
  };

  const closeCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFileToSend(e.target.files[0]);
      setImageURL(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleClassify = () => {
    if (!fileToSend) {
      setError('Please upload or capture an image first.');
      return;
    }
    
    setIsLoading(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const formData = new FormData();
        formData.append('file', fileToSend);
        formData.append('citizen_type', citizenType);
        formData.append('lat', position.coords.latitude);
        formData.append('lng', position.coords.longitude);

        try {
          const response = await fetch('http://127.0.0.1:8000/predict/', {
            method: 'POST',
            body: formData,
          });
          if (!response.ok) throw new Error('Prediction request failed');
          const data = await response.json();
          onResult(data, imageURL);
        } catch (error) {
          setError('There was a problem with the prediction server.');
        } finally {
          setIsLoading(false);
        }
      },
      (geoError) => {
        setError('Could not get location. Please enable location services in your browser and try again.');
        setIsLoading(false);
      }
    );
  };

  return (
    <>
      {isCameraOpen && (
        <div className="camera-modal">
          <video ref={videoRef} autoPlay playsInline className="camera-view"></video>
          <button onClick={takePhoto}>Take Photo</button>
          <button onClick={closeCamera} style={{ marginLeft: '10px' }}>Close Camera</button>
        </div>
      )}
      <div className="card">
        <h2>Upload Waste Image</h2>
        <p>Selected Type: <strong>{citizenType.charAt(0).toUpperCase() + citizenType.slice(1)}</strong></p>
        <div style={{ margin: '20px 0', display: 'flex', justifyContent: 'center', gap: '10px', alignItems: 'center' }}>
          <input type="file" accept="image/*" onChange={handleFileChange} disabled={isLoading} />
          <span>OR</span>
          <button onClick={openCamera} disabled={isLoading}>Use Camera</button>
        </div>
        {imageURL && (
          <div style={{ margin: '20px 0' }}>
            <img src={imageURL} alt="Preview" style={{ maxWidth: '300px', borderRadius: '8px' }} />
          </div>
        )}
        <button onClick={handleClassify} disabled={isLoading || !fileToSend}>
          {isLoading ? 'Processing...' : 'Predict Reward'}
        </button>
        {error && <p style={{ color: 'yellow', marginTop: '15px' }}>{error}</p>}
        <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
      </div>
    </>
  );
};

export default UploadForm;