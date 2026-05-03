import { create } from 'zustand';

interface AppState {
  isNearAI: boolean;
  setIsNearAI: (near: boolean) => void;
  transcription: string;
  setTranscription: (text: string) => void;
  isRecording: boolean;
  setIsRecording: (recording: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  isNearAI: false,
  setIsNearAI: (near) => set({ isNearAI: near }),
  transcription: "",
  setTranscription: (text) => set({ transcription: text }),
  isRecording: false,
  setIsRecording: (recording) => set({ isRecording: recording }),
}));
