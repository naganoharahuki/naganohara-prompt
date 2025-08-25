
import React, { useState, useCallback } from 'react';
import { CopyIcon, CheckIcon, JsonIcon } from './icons';

interface FinalPromptDisplayProps {
    negativePrompt: string;
    finalJson: string;
}

const FinalPromptDisplay: React.FC<FinalPromptDisplayProps> = ({ negativePrompt, finalJson }) => {
    const [copiedNegative, setCopiedNegative] = useState(false);
    const [copiedJson, setCopiedJson] = useState(false);

    const handleCopy = useCallback(async (textToCopy: string, type: 'negative' | 'json') => {
        try {
            await navigator.clipboard.writeText(textToCopy);
            if (type === 'negative') setCopiedNegative(true);
            else setCopiedJson(true);
            
            setTimeout(() => {
                if (type === 'negative') setCopiedNegative(false);
                else setCopiedJson(false);
            }, 2000);
        } catch (err) {
            console.error('Gagal menyalin teks: ', err);
        }
    }, []);

    return (
        <div className="mt-10 bg-stone-800/70 backdrop-blur-sm border border-orange-500/30 rounded-xl shadow-lg shadow-orange-900/40 overflow-hidden p-6">
            <h3 className="text-2xl font-bold text-yellow-300 mb-4">Prompt Final & Tambahan</h3>
            <div className="space-y-6">
                {/* Negative Prompt */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold text-orange-300">Prompt Negatif (Gabungan)</h4>
                        <button
                            onClick={() => handleCopy(negativePrompt, 'negative')}
                            className="p-1.5 text-orange-300 hover:text-yellow-300 transition-colors"
                            title="Salin Prompt Negatif"
                        >
                            {copiedNegative ? <CheckIcon /> : <CopyIcon />}
                        </button>
                    </div>
                    <p className="text-sm bg-black/20 p-3 rounded-md text-orange-100">{negativePrompt}</p>
                </div>

                {/* Final JSON Output */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold text-orange-300 flex items-center gap-2"><JsonIcon/>Output JSON Final</h4>
                        <button
                            onClick={() => handleCopy(finalJson, 'json')}
                            className="p-1.5 text-orange-300 hover:text-yellow-300 transition-colors"
                            title="Salin JSON"
                        >
                            {copiedJson ? <CheckIcon /> : <CopyIcon />}
                        </button>
                    </div>
                    <pre className="text-sm bg-black/20 p-3 rounded-md text-orange-100 whitespace-pre-wrap overflow-x-auto max-h-96">
                        <code>{finalJson}</code>
                    </pre>
                </div>
            </div>
        </div>
    );
};

export default FinalPromptDisplay;
    