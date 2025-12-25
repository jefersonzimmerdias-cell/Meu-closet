import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, ShoppingItem, FashionStyle, Gender } from '../types';
import { Camera, Upload, Wand2, Download, ShoppingBag, ExternalLink, Loader2, Sparkles, LogOut, Settings2, ShieldCheck } from 'lucide-react';
import { editImage, findShoppingLinks, getStyleAdvice, generateOutfitPrompts } from '../services/geminiService';

interface DashboardProps {
  user: UserProfile;
  onLogout: () => void;
}

interface Suggestion {
  imageUrl: string;
  prompt: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([]);
  const [searchSummary, setSearchSummary] = useState('');
  const [advice, setAdvice] = useState('');
  
  // Allow user to temporarily override style for generation
  const [currentStyle, setCurrentStyle] = useState<FashionStyle>(user.style);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Load initial advice based on USER profile (not temp style)
    const loadAdvice = async () => {
        const text = await getStyleAdvice(`${user.style} style, ${user.age} years old, ${user.gender}, ${user.height}, ${user.weight}`);
        setAdvice(text);
    };
    loadAdvice();
  }, [user]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
        setGeneratedImage(null); // Reset generated on new upload
        setSuggestions([]); // Reset suggestions
      };
      reader.readAsDataURL(file);
    }
  };

  const getStrictGenderPrompt = (baseDescription: string) => {
    const isMale = user.gender === Gender.MALE;
    const targetGender = isMale ? 'HOMEM' : 'MULHER';
    const avoidGender = isMale ? 'MULHER' : 'HOMEM';
    const genderAdjective = isMale ? 'masculino' : 'feminino';

    return `Ação: Trocar as roupas da pessoa na foto.
    Pessoa Original: É um(a) ${targetGender}.
    Nova Roupa: ${baseDescription}.
    
    INSTRUÇÕES CRÍTICAS DE PRESERVAÇÃO:
    1. MANTENHA RIGOROSAMENTE O ROSTO E O CORPO ${targetGender} ORIGINAL.
    2. NÃO TRANSFORME A PESSOA EM ${avoidGender}.
    3. Mantenha a pose exata e o fundo original.
    4. Certifique-se que o caimento da roupa seja ${genderAdjective}.`;
  };

  const handleGenerate = async () => {
    if (!originalImage || !prompt) return;

    setIsGenerating(true);
    setSuggestions([]); // Clear suggestions mode
    try {
        // Enforce strict prompt for manual entry too
        const strictPrompt = getStrictGenderPrompt(prompt);
        
        const result = await editImage(originalImage, strictPrompt);
        if (result) {
            setGeneratedImage(result);
            // Automatically trigger shopping search for the prompt
            handleShopSearch(prompt);
        }
    } catch (error) {
        alert("Falha ao gerar imagem. Tente novamente.");
    } finally {
        setIsGenerating(false);
    }
  };

  const handleSuggestLooks = async () => {
    if (!originalImage) return;
    setIsGenerating(true);
    setGeneratedImage(null); // Clear single mode
    setSuggestions([]);

    try {
      const userContext = `Estilo ${currentStyle}, ${user.age} anos, ${user.height}, ${user.weight}, Gênero: ${user.gender}`;
      
      // Pass the current selected style (which might be Intimates) to the service
      const prompts = await generateOutfitPrompts(currentStyle, user.gender, userContext);
      
      // Execute in parallel
      const promises = prompts.map(async (p) => {
        // Construct a STRICT prompt to preserve identity
        const strictPrompt = getStrictGenderPrompt(p);
        
        const img = await editImage(originalImage, strictPrompt);
        return { imageUrl: img, prompt: p };
      });

      const results = await Promise.all(promises);
      const validResults = results.filter(r => r.imageUrl !== null) as Suggestion[];
      
      setSuggestions(validResults);
    } catch (error) {
      console.error(error);
      alert("Erro ao gerar sugestões.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShopSearch = async (searchQuery: string) => {
    setIsSearching(true);
    try {
        const { text, items } = await findShoppingLinks(searchQuery, `${currentStyle} style, ${user.gender}`);
        setSearchSummary(text);
        setShoppingItems(items);
        // Scroll to shopping section on mobile
        const el = document.getElementById('shopping-section');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error(error);
    } finally {
        setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col md:flex-row">
      {/* Sidebar / Tools */}
      <div className="w-full md:w-96 bg-gray-900 border-r border-gray-800 flex flex-col h-auto md:h-screen overflow-y-auto z-10 shrink-0">
        <div className="p-6 border-b border-gray-800 flex justify-between items-center">
            <div>
                <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                        Meu Closet
                    </h1>
                </div>
                <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-gray-500">Olá, {user.name}</p>
                    {user.isAdmin && <span className="text-[10px] bg-purple-900 text-purple-200 px-1.5 py-0.5 rounded flex items-center gap-1"><ShieldCheck className="w-3 h-3"/> Admin</span>}
                </div>
            </div>
            <button onClick={onLogout} className="text-gray-500 hover:text-white" title="Sair">
                <LogOut className="w-5 h-5"/>
            </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
            {/* Style Advice */}
            {advice && (
                <div className="bg-purple-900/20 border border-purple-500/30 p-4 rounded-lg">
                    <p className="text-sm text-purple-200 italic">"{advice}"</p>
                </div>
            )}

            {/* Input Section */}
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">1. Envie sua foto</label>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    accept="image/*" 
                    className="hidden" 
                />
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-gray-600 hover:border-purple-500 hover:bg-gray-800 rounded-xl p-6 transition flex flex-col items-center gap-2 group"
                >
                    <div className="p-3 bg-gray-800 group-hover:bg-gray-700 rounded-full">
                        <Camera className="w-6 h-6 text-gray-400 group-hover:text-purple-400" />
                    </div>
                    <span className="text-sm text-gray-400">Clique para enviar ou tirar foto</span>
                </button>
            </div>

            <div className={`transition-opacity duration-300 ${!originalImage ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                <label className="block text-sm font-medium text-gray-300 mb-2">2. Escolha o Estilo de Sugestão</label>
                
                {/* Quick Style Switcher */}
                <div className="relative mb-4">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <Settings2 className="w-4 h-4"/>
                    </div>
                    <select 
                        value={currentStyle}
                        onChange={(e) => setCurrentStyle(e.target.value as FashionStyle)}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:ring-2 focus:ring-purple-500 appearance-none cursor-pointer"
                    >
                        {Object.values(FashionStyle).map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </div>

                {/* Suggestions Button */}
                <button
                    onClick={handleSuggestLooks}
                    disabled={isGenerating}
                    className="w-full mb-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-lg transition flex items-center justify-center gap-2 shadow-lg"
                >
                    {isGenerating && suggestions.length === 0 ? <Loader2 className="animate-spin w-5 h-5"/> : <Sparkles className="w-5 h-5" />}
                    Sugerir Looks ({currentStyle})
                </button>

                <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-gray-700"></div>
                    <span className="flex-shrink mx-4 text-gray-500 text-xs">OU DIGITE</span>
                    <div className="flex-grow border-t border-gray-700"></div>
                </div>

                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={`Ex: 'vestido vermelho longo' para ${user.gender === 'Masculino' ? 'ele' : 'ela'}`}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-sm text-white focus:ring-2 focus:ring-purple-500 min-h-[80px] mt-2"
                />
                
                <button
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt}
                    className="mt-2 w-full bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center gap-2"
                >
                    {isGenerating && !suggestions.length ? <Loader2 className="animate-spin w-4 h-4"/> : <Wand2 className="w-4 h-4" />}
                    Criar Edição
                </button>
            </div>

            {/* Shopping Results */}
            <div id="shopping-section">
                {shoppingItems.length > 0 && (
                    <div className="pt-6 border-t border-gray-800 animate-fadeIn">
                        <div className="flex items-center gap-2 mb-4">
                            <ShoppingBag className="w-5 h-5 text-green-400" />
                            <h3 className="font-semibold text-white">Onde Comprar</h3>
                        </div>
                        {isSearching && <p className="text-gray-500 text-sm mb-2">Buscando...</p>}
                        <div className="space-y-3">
                            {shoppingItems.map((item, idx) => (
                                <a 
                                    key={idx} 
                                    href={item.uri} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="block bg-gray-800 hover:bg-gray-700 p-3 rounded-lg border border-gray-700 transition group"
                                >
                                    <div className="flex justify-between items-start">
                                        <span className="text-sm text-gray-200 font-medium line-clamp-2">{item.title}</span>
                                        <ExternalLink className="w-3 h-3 text-gray-500 group-hover:text-white" />
                                    </div>
                                    {item.source && <span className="text-xs text-gray-500 mt-1 block">{item.source}</span>}
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 bg-gray-950 p-4 md:p-8 flex items-start justify-center relative overflow-y-auto">
        {/* Background Decorative Blobs */}
        <div className="fixed top-0 left-0 w-96 h-96 bg-purple-900/20 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="fixed bottom-0 right-0 w-96 h-96 bg-pink-900/20 rounded-full blur-[100px] pointer-events-none"></div>

        {!originalImage ? (
             <div className="text-center text-gray-500 z-0 mt-20">
                <Upload className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="text-xl font-light">Envie uma foto para começar sua transformação</p>
             </div>
        ) : (
            <div className="w-full max-w-6xl z-0 space-y-8 pb-10">
                
                {/* 1. Original Image Section (Always visible but compact if results exist) */}
                {!generatedImage && suggestions.length === 0 ? (
                    <div className="max-w-md mx-auto space-y-2">
                         <div className="flex justify-between items-center text-gray-400 text-xs uppercase tracking-wider font-semibold px-1">
                            <span>Sua Foto</span>
                        </div>
                        <div className="relative group rounded-2xl overflow-hidden border border-gray-800 bg-gray-900 shadow-2xl aspect-[3/4]">
                            <img src={originalImage} alt="Original" className="w-full h-full object-cover" />
                        </div>
                    </div>
                ) : null}

                {/* 2. Loading State */}
                {isGenerating && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                         <div className="relative w-24 h-24 mb-6">
                            <div className="absolute inset-0 border-4 border-purple-500/30 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-t-purple-500 rounded-full animate-spin"></div>
                         </div>
                         <h3 className="text-2xl font-bold text-white mb-2">A IA está trabalhando...</h3>
                         <p className="text-purple-300 animate-pulse">Criando looks {currentStyle}...</p>
                    </div>
                )}

                {/* 3. Results: Grid of Suggestions */}
                {suggestions.length > 0 && !isGenerating && (
                    <div className="animate-fadeIn">
                        <div className="flex items-center justify-between mb-6">
                             <h2 className="text-2xl font-bold text-white">Sugestões: {currentStyle}</h2>
                             <button onClick={() => {setSuggestions([]); setGeneratedImage(null);}} className="text-sm text-gray-400 hover:text-white underline">Limpar</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {suggestions.map((s, i) => (
                                <div key={i} className="space-y-3 group">
                                    <div className="relative rounded-2xl overflow-hidden border border-gray-800 bg-gray-900 shadow-2xl aspect-[3/4]">
                                        <img src={s.imageUrl} alt={`Sugestão ${i+1}`} className="w-full h-full object-cover" />
                                        
                                        {/* Overlay Actions */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-6">
                                            <p className="text-sm text-gray-200 mb-4 line-clamp-3 font-medium shadow-black drop-shadow-md">{s.prompt}</p>
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={() => handleShopSearch(s.prompt)}
                                                    className="flex-1 bg-white text-black font-bold py-2 px-4 rounded-full text-sm hover:bg-gray-200 transition flex items-center justify-center gap-2"
                                                >
                                                    <ShoppingBag className="w-4 h-4"/> Comprar
                                                </button>
                                                <a 
                                                    href={s.imageUrl} 
                                                    download={`suggestion-${i}.png`}
                                                    className="bg-gray-800/80 backdrop-blur text-white p-2 rounded-full hover:bg-gray-700 transition"
                                                >
                                                    <Download className="w-5 h-5"/>
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="md:hidden">
                                        <p className="text-sm text-gray-400 mb-2">{s.prompt}</p>
                                        <button 
                                            onClick={() => handleShopSearch(s.prompt)}
                                            className="w-full bg-gray-800 text-white py-2 rounded-lg text-sm border border-gray-700"
                                        >
                                            Ver onde comprar
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 4. Result: Single Generated Image */}
                {generatedImage && !isGenerating && (
                     <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 animate-fadeIn">
                        <div className="space-y-2">
                            <span className="text-xs font-semibold text-gray-500 uppercase">Original</span>
                            <div className="relative rounded-2xl overflow-hidden border border-gray-800 bg-gray-900 aspect-[3/4]">
                                <img src={originalImage} alt="Original" className="w-full h-full object-cover opacity-80" />
                            </div>
                        </div>
                        <div className="space-y-2">
                             <div className="flex justify-between items-center">
                                <span className="text-xs font-semibold text-purple-400 uppercase">Resultado</span>
                                <a href={generatedImage} download="generated.png" className="text-xs flex items-center gap-1 text-gray-400 hover:text-white"><Download className="w-3 h-3"/> Baixar</a>
                             </div>
                            <div className="relative rounded-2xl overflow-hidden border border-purple-500/30 bg-gray-900 shadow-2xl aspect-[3/4]">
                                <img src={generatedImage} alt="Generated" className="w-full h-full object-cover" />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};