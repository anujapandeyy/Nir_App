import React, { useState, useEffect } from "react";
import users from './components/users.json'; // JSON with accounts & passwords
import SplashScreen from "./components/SplashScreen.jsx";
import LogoScreen from "./components/LogoScreen.jsx";
import RegScreen from "./components/RegScreen.jsx";
import LoginScreen from "./components/LoginScreen.jsx";
import CitizenTypeSelect from "./components/CitizenTypeSelect.jsx";
import UploadForm from "./components/UploadForm.jsx";
import ResultCard from "./components/ResultCard.jsx";
import BlockchainPopup from "./components/BlockchainPopup.jsx";

function App() {
  const [step, setStep] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);
  const [citizenType, setCitizenType] = useState("");
  const [result, setResult] = useState(null);
  const [uploadedImageURL, setUploadedImageURL] = useState("");
  const [showBlockchainPopup, setShowBlockchainPopup] = useState(false);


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
      {step === 0 && <LogoScreen onNext={() => setStep(1)} />}
      {step === 1 && (
        <LoginScreen
          onLoginSuccess={() => setStep(3)}
          onRegister={() => setStep(2)}
        />
      )}
      {step === 2 && (
        <RegScreen
          onSubmit={() => setStep(0)}
        />
      )}
      {step === 3 && (
        <CitizenTypeSelect
          onSelect={(type) => {
            setCitizenType(type);
            setStep(4);
          }}
        />
      )}
      {step === 4 && (
        <UploadForm
          citizenType={citizenType}
          onResult={(res, imageURL) => {
            setResult(res);
            setUploadedImageURL(imageURL);
            setStep(5);
          }}
        />
      )}
      {step === 5 && (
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