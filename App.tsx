
import React, { useState, useEffect } from 'react';
import { AppScreen, UserProfile, Gender, FashionStyle } from './types';
import { Login } from './components/Login';
import { Onboarding } from './components/Onboarding';
import { Dashboard } from './components/Dashboard';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>(AppScreen.LOGIN);
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Initialize Admin User
  useEffect(() => {
    const adminUsername = "ADM 01";
    const storageKey = `stylemyself_user_${adminUsername}`;
    
    // Check if admin already exists to avoid overwriting (or force update if needed, but safe check is better)
    if (!localStorage.getItem(storageKey)) {
        const adminProfile: UserProfile = {
            name: adminUsername,
            password: "@Katatal93",
            age: 30, // Default profile
            gender: Gender.FEMALE, // Default profile
            height: "170cm",
            weight: "65kg",
            style: FashionStyle.CHIC,
            isAdmin: true
        };
        localStorage.setItem(storageKey, JSON.stringify(adminProfile));
        console.log("Admin user seeded.");
    }
  }, []);

  // User logs in successfully (existing user)
  const handleLoginSuccess = (profile: UserProfile) => {
    setUserProfile(profile);
    setCurrentScreen(AppScreen.DASHBOARD);
  };

  // User starts registration flow (new user)
  const handleRegisterStart = (name: string, pass: string) => {
    setUsername(name);
    setPassword(pass);
    setCurrentScreen(AppScreen.ONBOARDING);
  };

  // User completes onboarding
  const handleOnboardingComplete = (profile: UserProfile) => {
    // Save to local storage for future logins
    const storageKey = `stylemyself_user_${profile.name}`;
    localStorage.setItem(storageKey, JSON.stringify(profile));

    setUserProfile(profile);
    setCurrentScreen(AppScreen.DASHBOARD);
  };

  const handleLogout = () => {
    setUserProfile(null);
    setCurrentScreen(AppScreen.LOGIN);
  }

  return (
    <>
      {currentScreen === AppScreen.LOGIN && (
        <Login 
            onLoginSuccess={handleLoginSuccess}
            onRegisterStart={handleRegisterStart}
        />
      )}
      
      {currentScreen === AppScreen.ONBOARDING && (
        <Onboarding 
            username={username} 
            password={password}
            onComplete={handleOnboardingComplete} 
        />
      )}
      
      {currentScreen === AppScreen.DASHBOARD && userProfile && (
        <Dashboard user={userProfile} onLogout={handleLogout} />
      )}
    </>
  );
};

export default App;
