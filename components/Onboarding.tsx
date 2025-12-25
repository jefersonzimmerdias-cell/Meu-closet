import React, { useState } from 'react';
import { UserProfile, FashionStyle, Gender } from '../types';
import { Ruler, Weight, Calendar, Shirt, CheckCircle, Users } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
  username: string;
  password?: string;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete, username, password }) => {
  const [step, setStep] = useState(1);
  const totalSteps = 4;
  
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    name: username,
    password: password,
    style: FashionStyle.CASUAL,
    gender: Gender.FEMALE // Default
  });

  const updateProfile = (key: keyof UserProfile, value: any) => {
    setProfile(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      if (profile.age && profile.height && profile.weight && profile.style && profile.gender) {
        onComplete(profile as UserProfile);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      <div className="w-full max-w-2xl">
        <div className="mb-8">
            <div className="flex justify-between mb-2">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`h-2 flex-1 mx-1 rounded-full transition-all duration-500 ${i <= step ? 'bg-purple-500' : 'bg-gray-700'}`}></div>
                ))}
            </div>
            <h2 className="text-2xl font-bold text-white mt-4">
                {step === 1 && "Identificação"}
                {step === 2 && "Suas Medidas"}
                {step === 3 && "Defina seu Estilo"}
                {step === 4 && "Quase lá!"}
            </h2>
            <p className="text-gray-400">
                {step === 1 && "Para sugestões adequadas ao seu perfil."}
                {step === 2 && "Isso nos ajuda a ajustar o caimento visualmente."}
                {step === 3 && "Vamos sugerir itens que combinam com você."}
                {step === 4 && "Confirme seus detalhes para salvar seu perfil."}
            </p>
        </div>

        <div className="bg-gray-800 rounded-xl p-8 shadow-xl border border-gray-700 min-h-[400px] flex flex-col justify-between">
            
            {/* Step 1: Gender */}
            {step === 1 && (
                <div className="space-y-6 animate-fadeIn">
                    <label className="block text-sm font-medium text-gray-300 mb-4">Como você se identifica?</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {Object.values(Gender).map((g) => (
                            <button
                                key={g}
                                onClick={() => updateProfile('gender', g)}
                                className={`p-6 rounded-xl border text-center transition-all ${
                                    profile.gender === g
                                    ? 'bg-purple-600/20 border-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                                    : 'bg-gray-700 border-gray-600 text-gray-400 hover:bg-gray-600'
                                }`}
                            >
                                <Users className="w-8 h-8 mx-auto mb-3" />
                                <span className="text-lg font-medium">{g}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Step 2: Measurements */}
            {step === 2 && (
                <div className="space-y-6 animate-fadeIn">
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                            <Calendar className="w-4 h-4 text-purple-400"/> Idade
                        </label>
                        <input
                            type="number"
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-purple-500"
                            placeholder="ex: 25"
                            value={profile.age || ''}
                            onChange={(e) => updateProfile('age', parseInt(e.target.value))}
                        />
                    </div>
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                            <Ruler className="w-4 h-4 text-purple-400"/> Altura (cm)
                        </label>
                        <input
                            type="text"
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-purple-500"
                            placeholder="ex: 175cm"
                            value={profile.height || ''}
                            onChange={(e) => updateProfile('height', e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                            <Weight className="w-4 h-4 text-purple-400"/> Peso (kg)
                        </label>
                        <input
                            type="text"
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-purple-500"
                            placeholder="ex: 70kg"
                            value={profile.weight || ''}
                            onChange={(e) => updateProfile('weight', e.target.value)}
                        />
                    </div>
                </div>
            )}

            {/* Step 3: Style */}
            {step === 3 && (
                <div className="grid grid-cols-2 gap-4 animate-fadeIn overflow-y-auto max-h-[400px]">
                    {Object.values(FashionStyle).map((style) => (
                        <button
                            key={style}
                            onClick={() => updateProfile('style', style)}
                            className={`p-4 rounded-xl border transition-all ${
                                profile.style === style 
                                ? 'bg-purple-600/20 border-purple-500 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.3)]' 
                                : 'bg-gray-700 border-gray-600 text-gray-400 hover:bg-gray-600'
                            }`}
                        >
                            <Shirt className="w-8 h-8 mx-auto mb-2 opacity-80" />
                            <span className="font-semibold block text-sm">{style}</span>
                        </button>
                    ))}
                </div>
            )}

            {/* Step 4: Confirmation */}
            {step === 4 && (
                <div className="space-y-6 animate-fadeIn text-center">
                    <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-10 h-10 text-green-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-white">Tudo pronto, {profile.name}!</h3>
                    <div className="bg-gray-700/50 p-4 rounded-lg text-left inline-block w-full text-sm space-y-2">
                        <p className="text-gray-300"><strong className="text-white">Gênero:</strong> {profile.gender}</p>
                        <p className="text-gray-300"><strong className="text-white">Estilo Principal:</strong> {profile.style}</p>
                        <p className="text-gray-300"><strong className="text-white">Medidas:</strong> {profile.height}, {profile.weight}</p>
                    </div>
                    <p className="text-sm text-gray-400">Suas credenciais foram salvas para o próximo acesso.</p>
                </div>
            )}

            <button
                onClick={handleNext}
                disabled={step === 2 && (!profile.age || !profile.height || !profile.weight)}
                className="mt-8 w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-bold py-3 px-6 rounded-lg transition"
            >
                {step === 4 ? "Acessar Meu Closet" : "Próximo Passo"}
            </button>
        </div>
      </div>
    </div>
  );
};