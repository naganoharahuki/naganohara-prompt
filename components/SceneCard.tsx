
import React, { useState, useCallback } from 'react';
import type { Scene } from '../types';
import { CopyIcon, CheckIcon, EditIcon } from './icons';

interface SceneCardProps {
    scene: Scene;
    onUpdate: (sceneNumber: number, newPromptID: string) => void;
}

const SceneCard: React.FC<SceneCardProps> = ({ scene, onUpdate }) => {
    const [copiedId, setCopiedId] = useState(false);
    const [copiedEn, setCopiedEn] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedPrompt, setEditedPrompt] = useState(scene.promptID);

    const handleCopy = useCallback(async (textToCopy: string, type: 'id' | 'en') => {
        try {
            await navigator.clipboard.writeText(textToCopy);
            if (type === 'id') setCopiedId(true);
            else setCopiedEn(true);
            
            setTimeout(() => {
                if (type === 'id') setCopiedId(false);
                else setCopiedEn(false);
            }, 2000);
        } catch (err) {
            console.error('Gagal menyalin teks: ', err);
        }
    }, []);

    const handleSaveEdit = () => {
        onUpdate(scene.sceneNumber, editedPrompt);
        setIsEditing(false);
    };

    return (
        <div className="bg-stone-800/70 backdrop-blur-sm border border-orange-500/30 rounded-xl shadow-lg shadow-orange-900/40 overflow-hidden">
            <div className="p-4 bg-stone-900/50 border-b border-orange-500/30">
                <h3 className="text-xl font-bold text-yellow-300">Adegan {scene.sceneNumber}</h3>
            </div>
            
            <div className="p-4 space-y-4">
                {/* Kolom Bahasa Indonesia */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold text-orange-300">Prompt (Bahasa Indonesia)</h4>
                        <div className="flex items-center gap-2">
                             <button
                                onClick={() => setIsEditing(!isEditing)}
                                className="p-1.5 text-orange-300 hover:text-yellow-300 transition-colors"
                                title={isEditing ? "Batal" : "Edit"}
                            >
                                <EditIcon />
                            </button>
                            <button
                                onClick={() => handleCopy(scene.promptID, 'id')}
                                className="p-1.5 text-orange-300 hover:text-yellow-300 transition-colors"
                                title="Salin"
                            >
                                {copiedId ? <CheckIcon /> : <CopyIcon />}
                            </button>
                        </div>
                    </div>
                    {isEditing ? (
                        <div>
                             <textarea
                                value={editedPrompt}
                                onChange={(e) => setEditedPrompt(e.target.value)}
                                className="w-full h-48 p-2 bg-stone-900 border border-yellow-400/50 rounded-md focus:ring-1 focus:ring-yellow-400 text-orange-100 text-sm"
                            />
                            <button onClick={handleSaveEdit} className="mt-2 px-3 py-1 bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold rounded-md transition-colors">
                                Simpan
                            </button>
                        </div>
                    ) : (
                        <p className="text-sm bg-black/20 p-3 rounded-md border border-transparent text-orange-100 whitespace-pre-wrap font-mono">{scene.promptID}</p>
                    )}
                </div>

                {/* Kolom Bahasa Inggris */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold text-teal-300">Final Prompt (English)</h4>
                        <button
                            onClick={() => handleCopy(scene.promptEN, 'en')}
                            className="p-1.5 text-teal-300 hover:text-teal-200 transition-colors"
                            title="Salin"
                        >
                            {copiedEn ? <CheckIcon /> : <CopyIcon />}
                        </button>
                    </div>
                    <p className="text-sm bg-gray-900/50 p-3 rounded-md border border-transparent text-teal-100 whitespace-pre-wrap font-mono">{scene.promptEN}</p>
                </div>
            </div>
        </div>
    );
};

export default SceneCard;
    