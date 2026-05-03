import { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";

const IN_SAMPLE_RATE = 16000;
const OUT_SAMPLE_RATE = 24000;

function encodePCM(pcmArray: Float32Array): string {
    const buffer = new ArrayBuffer(pcmArray.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < pcmArray.length; i++) {
        let s = Math.max(-1, Math.min(1, pcmArray[i]));
        view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk) as unknown as number[]);
    }
    return btoa(binary);
}

function decodePCM(base64: string): Float32Array {
    const binary = atob(base64);
    const floatArray = new Float32Array(binary.length / 2);
    const view = new DataView(new ArrayBuffer(binary.length));
    for (let i = 0; i < binary.length; i++) {
        view.setUint8(i, binary.charCodeAt(i));
    }
    for (let i = 0; i < floatArray.length; i++) {
        const int16 = view.getInt16(i * 2, true);
        floatArray[i] = int16 / (int16 < 0 ? 0x8000 : 0x7FFF);
    }
    return floatArray;
}

export function useLiveAPI(apiKey: string, systemInstruction: string) {
    const [status, _setStatus] = useState<"disconnected"|"connecting"|"connected">("disconnected");
    const [transcription, setTranscription] = useState("");
    
    const sessionRef = useRef<any>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const processorRef = useRef<ScriptProcessorNode | null>(null);
    
    const isPlayingRef = useRef(false);
    const startTimeRef = useRef(0);

    const statusRef = useRef<"disconnected"|"connecting"|"connected">("disconnected");

    const setStatus = (s: "disconnected"|"connecting"|"connected") => {
        statusRef.current = s;
        _setStatus(s);
    };

    const connect = useCallback(async () => {
        if (statusRef.current !== "disconnected") return;
        setStatus("connecting");
        setTranscription("Iniciando conexión. Conceda permisos de micrófono...");

        try {
            const ai = new GoogleGenAI({ apiKey });
            
            const stream = await navigator.mediaDevices.getUserMedia({ audio: {
                sampleRate: IN_SAMPLE_RATE,
                channelCount: 1,
                echoCancellation: true,
                noiseSuppression: true,
            } });
            streamRef.current = stream;

            const ctx = new AudioContext({ sampleRate: IN_SAMPLE_RATE });
            audioContextRef.current = ctx;

            const source = ctx.createMediaStreamSource(stream);
            const processor = ctx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            source.connect(processor);
            processor.connect(ctx.destination); 

            const sessionPromise = ai.live.connect({
                model: "gemini-3.1-flash-live-preview",
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: {
                        voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
                    },
                    systemInstruction,
                    // Habilitar transcripciones
                    // @ts-ignore
                    outputAudioTranscription: {},
                    // @ts-ignore 
                    inputAudioTranscription: {},
                },
                callbacks: {
                    onopen: () => {
                        setStatus("connected");
                        setTranscription("Conexión activa. AI escuchando... ¡Habla ahora!");
                        
                        processor.onaudioprocess = (e) => {
                            const inputData = e.inputBuffer.getChannelData(0);
                            const pcm16 = encodePCM(inputData);
                            sessionPromise.then(s => {
                                s.sendRealtimeInput({
                                    audio: {
                                        mimeType: "audio/pcm;rate=16000",
                                        data: pcm16
                                    }
                                });
                            });
                        };
                    },
                    onmessage: (msg: any) => {
                         const serverContent = msg.serverContent;
                         if (serverContent?.interrupted) {
                             isPlayingRef.current = false;
                         }

                         const audioData = serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                         if (audioData) {
                             const pcmArray = decodePCM(audioData);
                             playAudio(pcmArray);
                         }

                         // Extract text
                         const parts = serverContent?.modelTurn?.parts || [];
                         for (const p of parts) {
                             if (p.text) {
                                 setTranscription(prev => prev + p.text);
                             }
                         }
                    },
                    onclose: () => {
                        setStatus("disconnected");
                        setTranscription("Desconectado de IA.");
                        cleanup();
                    },
                    onerror: (e: any) => {
                        console.error("Live API Error:", e);
                        setStatus("disconnected");
                        setTranscription("Error conectando con IA.");
                        cleanup();
                    }
                }
            });

            sessionRef.current = sessionPromise;
            
        } catch(e) {
            console.error(e);
            setStatus("disconnected");
            setTranscription("Error de micrófono o conectando con IA. Inténtelo de nuevo.");
            cleanup();
        }
    }, [apiKey, systemInstruction]);

    const playAudio = (floatArray: Float32Array) => {
         if (!audioContextRef.current) return;
         const ctx = audioContextRef.current;
         if (ctx.state === 'suspended') ctx.resume();
         
         const buffer = ctx.createBuffer(1, floatArray.length, OUT_SAMPLE_RATE);
         buffer.copyToChannel(floatArray, 0);
         const source = ctx.createBufferSource();
         source.buffer = buffer;
         source.connect(ctx.destination);
         
         const currentTime = ctx.currentTime;
         if (!isPlayingRef.current || startTimeRef.current < currentTime) {
              startTimeRef.current = currentTime;
              isPlayingRef.current = true;
         }
         
         source.start(startTimeRef.current);
         startTimeRef.current += buffer.duration;
    };

    const cleanup = () => {
        if (processorRef.current) {
            processorRef.current.disconnect();
            processorRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
    };

    const disconnect = useCallback(() => {
        if (sessionRef.current) {
            sessionRef.current.then((s:any) => s.close());
            sessionRef.current = null;
        }
        setStatus("disconnected");
        setTranscription("Desconectado.");
        cleanup();
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => disconnect();
    }, []);

    return { connect, disconnect, status, transcription };
}
