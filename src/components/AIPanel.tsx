import { useEffect } from "react";
import { useStore } from "../store";
import { useLiveAPI } from "../hooks/useLiveAPI";

export function AIPanel() {
  const { isNearAI, setIsRecording } = useStore();
  
  // @ts-ignore - Vite will replace process.env.GEMINI_API_KEY
  const apiKey = process.env.GEMINI_API_KEY || "";
  
  const instruction = "Eres el Núcleo I.A., una inteligencia de plasma flotando en una casa de campo 3D. Tu objetivo es ser una compañera y guía para el usuario. Sé amistosa, amable y responde a sus comentarios de manera conversacional, muy corta (1 oración como máximo la mayor parte del tiempo). Habla en español. Estás en un mundo 3D y el usuario puede saltar, mirar a su alrededor. También hay una novia llamada Charo, y un cerdo llamado Marranito en la casa. Utiliza lenguaje natural hablado.";

  const { connect, disconnect, status, transcription } = useLiveAPI(apiKey, instruction);
  
  useEffect(() => {
    // Si entramos al rango de IA y no estamos grabando
    if (isNearAI && status === "disconnected") {
        connect();
    }
    // Si escapamos de la zona de IA, detenemos
    else if (!isNearAI && status !== "disconnected") {
        disconnect();
    }
  }, [isNearAI, status, connect, disconnect]);

  useEffect(() => {
      setIsRecording(status === "connected");
  }, [status, setIsRecording]);

  if (!isNearAI) return null;

  return (
    <div className="absolute right-0 top-0 h-full w-80 bg-black/80 backdrop-blur border-l border-blue-500/50 p-6 flex flex-col z-30 text-white shadow-[0_0_50px_rgba(59,130,246,0.4)] transition-all">
       <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500 mb-4 tracking-wider">
         NÚCLEO I.A. 
       </h2>
       
       <div className="flex-1 bg-white/5 rounded-xl border border-white/10 p-5 overflow-y-auto font-mono text-sm whitespace-pre-wrap flex flex-col space-y-4">
          <div className="text-blue-300">
             {transcription || "Esperando conexión..."}
          </div>
          {status === "connected" && (
             <div className="flex items-center space-x-2 text-green-400 mt-4">
                <div className="w-3 h-3 rounded-full bg-green-400 animate-ping"></div>
                <span className="font-bold">Escuchando en vivo...</span>
             </div>
          )}
          {status === "connecting" && (
             <div className="flex items-center space-x-2 text-yellow-400 mt-4">
                <div className="w-3 h-3 rounded-full bg-yellow-400 animate-pulse"></div>
                <span className="font-bold">Sincronizando neural...</span>
             </div>
          )}
       </div>
       
       <button 
         onPointerDown={(e) => { 
           e.stopPropagation(); 
           if (status === "disconnected") { connect(); }
           else { disconnect(); }
         }}
         className={`mt-6 w-full py-3 rounded-lg font-bold transition-all border ${
           status === "connected" ? 'bg-red-500/20 border-red-500 text-red-400 hover:bg-red-500/40' 
           : status === "connecting" ? 'bg-yellow-500/20 border-yellow-500 text-yellow-400 opacity-50 cursor-not-allowed'
           : 'bg-blue-600/20 border-blue-500 text-blue-400 hover:bg-blue-600/40'
         }`}
         disabled={status === "connecting"}
       >
         {status === "connected" ? "Desconectar I.A." 
           : status === "connecting" ? "Conectando..." 
           : "Forzar Conexión"}
       </button>
    </div>
  );
}
