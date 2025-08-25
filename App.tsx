
import React, { useState, useCallback, useMemo } from 'react';
import type { Scene } from './types';
import { generateStoryboard } from './services/geminiService';
import { DEFAULT_NEGATIVE_PROMPT, LOADING_MESSAGES } from './constants';
import SceneCard from './components/SceneCard';
import FinalPromptDisplay from './components/FinalPromptDisplay';
import { FireworkIcon, SparklesIcon } from './components/icons';

const App: React.FC = () => {
    const [idea, setIdea] = useState<string>('');
    const [storyboard, setStoryboard] = useState<Scene[]>([]);
    const [negativePrompt, setNegativePrompt] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [loadingMessage, setLoadingMessage] = useState<string>(LOADING_MESSAGES[0]);

    const handleGenerate = useCallback(async () => {
        if (!idea.trim() || isLoading) return;

        setIsLoading(true);
        setError(null);
        setStoryboard([]);
        setNegativePrompt('');

        const messageInterval = setInterval(() => {
            setLoadingMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
        }, 2500);

        try {
            const result = await generateStoryboard(idea);
            setStoryboard(result.storyboard);
            setNegativePrompt(result.negativePrompt || DEFAULT_NEGATIVE_PROMPT);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan yang tidak diketahui. Silakan coba lagi.');
        } finally {
            setIsLoading(false);
            clearInterval(messageInterval);
        }
    }, [idea, isLoading]);

    const handleSceneUpdate = (sceneNumber: number, newPromptID: string) => {
        setStoryboard(prev =>
            prev.map(scene =>
                scene.sceneNumber === sceneNumber ? { ...scene, promptID: newPromptID } : scene
            )
        );
    };

    const finalJsonString = useMemo(() => {
        if (storyboard.length === 0) return '';
        const structuredPrompt = {
            storyboard: storyboard.map(scene => ({
                scene: scene.sceneNumber,
                prompt: scene.promptEN, // Menggunakan prompt English final untuk JSON
            })),
            negative_prompt: negativePrompt,
        };
        return JSON.stringify(structuredPrompt, null, 2);
    }, [storyboard, negativePrompt]);

    return (
        <div 
            className="min-h-screen bg-stone-900 bg-cover bg-center text-orange-50 p-4 sm:p-6 lg:p-8" 
            style={{backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cg fill-rule='evenodd'%3E%3Cg fill='%23c2410c' fill-opacity='0.1'%3E%3Cpath d='M0 38.59l2.83-2.83 1.41 1.41L1.41 40H0v-1.41zM0 1.4l2.83 2.83 1.41-1.41L1.41 0H0v1.41zM38.59 40l-2.83-2.83 1.41-1.41L40 38.59V40h-1.41zM40 1.41l-2.83 2.83-1.41-1.41L38.59 0H40v1.41zM20 18.6l2.83-2.83 1.41 1.41L21.41 20l2.83 2.83-1.41 1.41L20 21.41l-2.83 2.83-1.41-1.41L18.59 20l-2.83-2.83 1.41-1.41L20 18.59z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`}}
        >
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-8 p-4 bg-black/30 rounded-lg border border-yellow-400/50 shadow-lg shadow-yellow-500/10">
                    <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-orange-400 to-red-500">
                        Generator Prompt Veo 3
                    </h1>
                    <p className="text-orange-200 mt-2 text-lg">Gaya Naganohara Yoimiya</p>
                </header>

                <main>
                    <div className="bg-stone-800/70 backdrop-blur-sm border border-orange-500/30 rounded-xl p-6 shadow-2xl shadow-orange-900/50">
                        <label htmlFor="idea-input" className="text-2xl font-bold text-yellow-300 flex items-center gap-2">
                           <SparklesIcon/> Ide Cerita Anda
                        </label>
                        <p className="text-orange-200 mt-1 mb-4">Masukkan ide dasar cerita Anda, dan AI akan mengembangkannya menjadi storyboard 6 adegan.</p>
                        <textarea
                            id="idea-input"
                            value={idea}
                            onChange={(e) => setIdea(e.target.value)}
                            placeholder="Contoh: Seorang gadis pembuat kembang api menemukan naga kecil yang terluka di hutan bambu..."
                            className="w-full h-32 p-4 bg-stone-900/80 border-2 border-orange-400/50 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all text-orange-100 placeholder-orange-400/60 resize-none"
                            disabled={isLoading}
                        />
                        <button
                            onClick={handleGenerate}
                            disabled={isLoading || !idea.trim()}
                            className="mt-4 w-full flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold text-lg rounded-lg shadow-lg hover:shadow-red-500/50 transform hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-6 h-6 border-4 border-t-transparent border-white rounded-full animate-spin"></div>
                                    <span>{loadingMessage}</span>
                                </>
                            ) : (
                                <>
                                   <FireworkIcon /> Buat Storyboard!
                                </>
                            )}
                        </button>
                        {error && <p className="mt-4 text-center text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</p>}
                    </div>

                    {storyboard.length > 0 && !isLoading && (
                        <div className="mt-10">
                            <h2 className="text-3xl font-bold text-center mb-6 text-yellow-300">Hasil Storyboard</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
                                {storyboard.map(scene => (
                                    <SceneCard
                                        key={scene.sceneNumber}
                                        scene={scene}
                                        onUpdate={handleSceneUpdate}
                                    />
                                ))}
                            </div>
                            <FinalPromptDisplay 
                                negativePrompt={negativePrompt}
                                finalJson={finalJsonString}
                            />
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default App;
   