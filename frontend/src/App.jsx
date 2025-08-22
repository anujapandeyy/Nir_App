import React, { useState, useEffect } from "react";
import SplashScreen from "./components/SplashScreen.jsx";
import LogoScreen from "./components/LogoScreen.jsx";
import CitizenTypeSelect from "./components/CitizenTypeSelect.jsx";
import UploadForm from "./components/UploadForm.jsx";
import ResultCard from "./components/ResultCard.jsx";
import BlockchainPopup from "./components/BlockchainPopup.jsx";

function App() {
  const [step, setStep] = useState(0);
  const [citizenType, setCitizenType] = useState("");
  const [result, setResult] = useState(null);
  const [uploadedImageURL, setUploadedImageURL] = useState("");
  const [showBlockchainPopup, setShowBlockchainPopup] = useState(false);

  useEffect(() => {
    if (step === 0) {
      const timer = setTimeout(() => setStep(1), 2500);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleNext = () => setStep(2);
  const handleGetReward = () => setShowBlockchainPopup(true);
  const handleBlockchainSuccess = (blockchainResult) => {
    console.log('Blockchain submission successful!', blockchainResult);
  };

  const prepareSubmissionData = (res) => {
    if (!res) {
      return {};
    }
    return {
      trashType: res.trash_type || 'Unknown',
      // The weightKg line has been removed
      locationType: 'Urban',
      citizenType: res.citizen_type || 'Unknown',
      areaDirtinessLevel: (res.cleanliness_score * 100).toFixed(0),
      rewardAmount: parseFloat((res.reward || '0').replace(/[^\d.]/g, ''))
    };
  };

  return (
    <div className="app">
      {step === 0 && <SplashScreen />}
      {step === 1 && <LogoScreen onNext={handleNext} />}
      {step === 2 && (
        <CitizenTypeSelect
          onSelect={(type) => {
            setCitizenType(type);
            setStep(3);
          }}
        />
      )}
      {step === 3 && (
        <UploadForm
          citizenType={citizenType}
          onResult={(res, imageURL) => {
            setResult(res);
            setUploadedImageURL(imageURL);
            setStep(4);
          }}
        />
      )}
      {step === 4 && (
        <ResultCard 
          result={result} 
          imageURL={uploadedImageURL} 
          onGetReward={handleGetReward}
        />
      )}
      <BlockchainPopup
        isOpen={showBlockchainPopup}
        onClose={() => setShowBlockchainPopup(false)}
        submissionData={prepareSubmissionData(result)}
        onSuccess={handleBlockchainSuccess}
      />
    </div>
  );
}

export default App;