
export interface Scene {
    sceneNumber: number;
    promptID: string; // Bahasa Indonesia
    promptEN: string; // Bahasa Inggris
}

export interface StoryboardResponse {
    storyboard: Scene[];
    negativePrompt: string;
}
    