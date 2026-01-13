
import React, { useState, useRef, useEffect } from 'react';
import { gemini } from '../services/geminiService';

const VoiceTutor: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState('Sẵn sàng trò chuyện...');
  const [isListening, setIsListening] = useState(false);
  
  const sessionRef = useRef<any>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef(new Set<AudioBufferSourceNode>());

  const startSession = async () => {
    try {
      setStatus('Đang kết nối...');
      setIsActive(true);

      inputAudioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = gemini.connectLive({
        onopen: () => {
          setStatus('Đang lắng nghe...');
          setIsListening(true);
          const source = inputAudioCtxRef.current!.createMediaStreamSource(stream);
          const scriptProcessor = inputAudioCtxRef.current!.createScriptProcessor(4096, 1, 1);
          
          scriptProcessor.onaudioprocess = (e: any) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const l = inputData.length;
            const int16 = new Int16Array(l);
            for (let i = 0; i < l; i++) {
              int16[i] = inputData[i] * 32768;
            }
            const base64 = btoa(String.fromCharCode(...new Uint8Array(int16.buffer)));
            
            sessionPromise.then((session: any) => {
              session.sendRealtimeInput({ 
                media: { data: base64, mimeType: 'audio/pcm;rate=16000' } 
              });
            });
          };

          source.connect(scriptProcessor);
          scriptProcessor.connect(inputAudioCtxRef.current!.destination);
        },
        onmessage: async (message: any) => {
          const audioBase64 = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (audioBase64 && outputAudioCtxRef.current) {
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioCtxRef.current.currentTime);
            
            // Inline decode/play for simplicity in this component
            const binaryString = atob(audioBase64);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
            
            const dataInt16 = new Int16Array(bytes.buffer);
            const buffer = outputAudioCtxRef.current.createBuffer(1, dataInt16.length, 24000);
            const channelData = buffer.getChannelData(0);
            for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;

            const source = outputAudioCtxRef.current.createBufferSource();
            source.buffer = buffer;
            source.connect(outputAudioCtxRef.current.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            sourcesRef.current.add(source);
          }
        },
        onerror: (e: any) => {
          console.error(e);
          setStatus('Lỗi kết nối');
        },
        onclose: () => {
          setIsActive(false);
          setStatus('Đã đóng kết nối');
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setStatus('Không thể truy cập Microphone');
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      // sessionRef.current.close(); // Hypothetical close
      window.location.reload(); // Quick reset for audio resources
    }
    setIsActive(false);
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 glass-morphism rounded-3xl shadow-xl border border-blue-100">
      <div className="mb-6 relative">
        <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${isActive ? 'bg-blue-500 scale-110' : 'bg-gray-200'}`}>
          {isActive ? (
            <div className="flex space-x-1">
               <div className="w-2 h-8 bg-white rounded animate-bounce" style={{animationDelay: '0s'}}></div>
               <div className="w-2 h-12 bg-white rounded animate-bounce" style={{animationDelay: '0.2s'}}></div>
               <div className="w-2 h-8 bg-white rounded animate-bounce" style={{animationDelay: '0.4s'}}></div>
            </div>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          )}
        </div>
      </div>
      
      <h3 className="text-xl font-bold text-gray-800 mb-2">Trò chuyện với Gia sư AI</h3>
      <p className="text-gray-600 text-center mb-8">{status}</p>

      {!isActive ? (
        <button 
          onClick={startSession}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-semibold shadow-lg transform transition active:scale-95"
        >
          Bắt đầu luyện nói
        </button>
      ) : (
        <button 
          onClick={stopSession}
          className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-full font-semibold shadow-lg transform transition active:scale-95"
        >
          Kết thúc
        </button>
      )}

      <div className="mt-8 text-sm text-gray-400 max-w-xs text-center">
        Hãy nói "Hello" để bắt đầu cuộc hội thoại. AI sẽ nghe và phản hồi lại bằng âm thanh.
      </div>
    </div>
  );
};

export default VoiceTutor;
