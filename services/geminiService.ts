
import { GoogleGenAI, Type } from "@google/genai";
import type { StoryboardResponse } from "../types";
import { DEFAULT_NEGATIVE_PROMPT } from "../constants";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY tidak ditemukan. Harap set variabel lingkungan process.env.API_KEY.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        negativePrompt: {
            type: Type.STRING,
            description: "Sebuah paragraf berisi prompt negatif umum yang digabungkan, seperti 'blurry, low quality, watermark, text, deformed hands, ugly, bad anatomy'."
        },
        storyboard: {
            type: Type.ARRAY,
            description: "Sebuah array berisi 6 objek adegan storyboard yang saling terhubung.",
            items: {
                type: Type.OBJECT,
                properties: {
                    sceneNumber: { type: Type.INTEGER, description: "Nomor urut adegan, dimulai dari 1." },
                    promptID: {
                        type: Type.STRING,
                        description: "Prompt Veo 3 yang sangat detail untuk adegan ini dalam Bahasa Indonesia. Sertakan deskripsi visual, aksi karakter, lingkungan, pencahayaan, gaya visual, pergerakan kamera, dan jika ada dialog, gunakan format `dialogue: \"Kalimat yang diucapkan.\"`"
                    },
                    promptEN: {
                        type: Type.STRING,
                        description: "Terjemahan Bahasa Inggris yang akurat dari promptID. Semua bagian harus diterjemahkan KECUALI teks di dalam `dialogue: \"...\"`. Teks dialog harus tetap dalam Bahasa Indonesia."
                    }
                },
                required: ["sceneNumber", "promptID", "promptEN"]
            }
        }
    },
    required: ["negativePrompt", "storyboard"]
};


export const generateStoryboard = async (idea: string): Promise<StoryboardResponse> => {
    try {
        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Berdasarkan ide utama ini: "${idea}", buatkan storyboard 6 adegan yang saling menyambung untuk video Veo 3. Kembangkan ide ini menjadi cerita yang lebih detail. Pastikan ada karakter yang konsisten di semua adegan. Untuk setiap adegan, buat prompt yang sangat detail dalam Bahasa Indonesia dan terjemahan Bahasa Inggrisnya. Jangan menerjemahkan dialog. Setiap prompt harus menyertakan detail tentang: deskripsi adegan, aksi karakter, lingkungan, pergerakan kamera (contoh: 'Medium shot, slow pan right'), pencahayaan (contoh: 'Golden hour lighting'), gaya visual (contoh: 'Gaya anime, warna cerah, terinspirasi Studio Ghibli'), dan selalu akhiri setiap prompt dengan kata kunci kualitas: 'ultra high definition, cinematic, 8k, professional cinematography, photorealistic'.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.8,
            }
        });

        const jsonText = result.text.trim();
        const parsedResponse = JSON.parse(jsonText);

        // Validasi dasar
        if (!parsedResponse.storyboard || !Array.isArray(parsedResponse.storyboard) || parsedResponse.storyboard.length !== 6) {
             throw new Error("Respon AI tidak valid atau tidak menghasilkan 6 adegan.");
        }
        
        return parsedResponse as StoryboardResponse;

    } catch (error) {
        console.error("Kesalahan saat memanggil Gemini API:", error);
        if (error instanceof Error && error.message.includes("API_KEY")) {
             throw new Error("Kunci API tidak valid atau hilang. Pastikan process.env.API_KEY sudah diatur dengan benar.");
        }
        throw new Error("Gagal menghasilkan storyboard dari AI. Silakan periksa konsol untuk detailnya.");
    }
};
    