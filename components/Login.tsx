import React, { useState } from 'react';
import { User, Lock, ArrowRight, UserPlus } from 'lucide-react';
import { UserProfile } from '../types';

interface LoginProps {
  onLoginSuccess: (profile: UserProfile) => void;
  onRegisterStart: (username: string, password: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess, onRegisterStart }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
        setError("Preencha todos os campos.");
        return;
    }

    const storageKey = `stylemyself_user_${username}`;
    const storedData = localStorage.getItem(storageKey);

    if (isRegistering) {
        // REGISTER FLOW
        if (storedData) {
            setError("Usuário já existe. Tente fazer login.");
            return;
        }
        // Proceed to onboarding
        onRegisterStart(username, password);
    } else {
        // LOGIN FLOW
        if (!storedData) {
            setError("Usuário não encontrado. Crie uma conta.");
            return;
        }

        try {
            const profile: UserProfile = JSON.parse(storedData);
            if (profile.password === password) {
                onLoginSuccess(profile);
            } else {
                setError("Senha incorreta.");
            }
        } catch (err) {
            setError("Erro ao ler dados do usuário.");
        }
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen p-4 overflow-hidden">
        
      {/* Background Image: Fitting Room / Red Curtain Style */}
      <div 
        className="absolute inset-0 z-0"
        style={{
            // Imagem de cortinas vermelhas / provador
            backgroundImage: 'url("https://images.unsplash.com/photo-1581337204873-ef36aa186caa?q=80&w=2070&auto=format&fit=crop")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        }}
      >
        {/* Overlay reduzido para 40% para que a imagem do fundo apareça bem */}
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"></div>
      </div>

      <div className="w-full max-w-md bg-black/60 backdrop-blur-xl rounded-2xl p-8 shadow-2xl border border-white/10 relative z-10">
        <div className="text-center mb-8">
          <div className="bg-purple-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/50">
            {isRegistering ? <UserPlus className="text-white w-8 h-8" /> : <User className="text-white w-8 h-8" />}
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Meu Closet</h1>
          <p className="text-gray-200 shadow-sm font-medium">
            {isRegistering ? "Crie seu perfil de estilo" : "Bem-vindo de volta"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">Usuário</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-gray-900/60 border border-gray-500 rounded-lg py-3 pl-10 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition shadow-inner"
                placeholder="Seu nome de usuário"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">Senha</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-900/60 border border-gray-500 rounded-lg py-3 pl-10 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition shadow-inner"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {error && (
              <p className="text-red-300 text-sm text-center bg-red-900/40 border border-red-500/30 p-2 rounded">{error}</p>
          )}

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 px-6 rounded-lg transition transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 shadow-lg"
          >
            {isRegistering ? "Iniciar Cadastro" : "Entrar"} <ArrowRight className="w-5 h-5" />
          </button>
        </form>
        
        <div className="mt-6 text-center">
            <button 
                onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
                className="text-gray-300 hover:text-white text-sm underline transition"
            >
                {isRegistering ? "Já tem uma conta? Faça login" : "Não tem conta? Cadastre-se"}
            </button>
        </div>
      </div>
      
       <div className="absolute bottom-4 text-xs text-gray-400 z-10">
            Powered by Gemini 2.5
       </div>
    </div>
  );
};