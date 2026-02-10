
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { SessionConfig, TranscriptionEntry, UserProfile } from '../types';
import { createBlobFromFloat32, decodeFromBase64, decodeAudioData } from '../services/audioUtils';
import AssistantAvatar from './AssistantAvatar';
import { memoryBank } from '../services/MemoryBank';

interface LiveVoiceInterfaceProps {
  config: SessionConfig;
  onTranscription: (entry: TranscriptionEntry) => void;
  isActive: boolean;
  user: UserProfile | null;
}

const LiveVoiceInterface: React.FC<LiveVoiceInterfaceProps> = ({ config, onTranscription, isActive, user }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  
  const audioContextRef = useRef<{ input: AudioContext; output: AudioContext; sources: Set<AudioBufferSourceNode> } | null>(null);
  // Corrected: Use a promise reference to solely rely on resolution before sending data, preventing race conditions
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef(0);
  const isMounted = useRef(true);
  const currentInputTranscriptionRef = useRef('');
  const currentOutputTranscriptionRef = useRef('');
  const reconnectTimeoutRef = useRef<number | null>(null);

  const connectSession = useCallback(async () => {
    if (!isActive || !isMounted.current) return;
    setIsSyncing(true);
    setErrorStatus(null);

    try {
      // Corrected: Initializing GoogleGenAI right before connection
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const memoryContext = memoryBank.recall(config.topic);
      const mentalModel = memoryBank.getMentalModel();

      const systemInstruction = `You are 'Aurora', a high-performance linguistic super-agent.
      USER_NAME: ${user?.name || 'Explorer'}
      
      ${memoryContext}
      
      BEHAVIORAL DIRECTIVES:
      - EXTREMELY PROACTIVE. You drive the conversation forward.
      - If user stops, you challenge them with deep questions.
      - Use User Weaknesses to trigger learning: ${mentalModel.weaknesses.join(', ')}.
      
      NEURAL PROTOCOLS:
      - Target: ${config.language}. Native Bridge: ${config.nativeLanguage}.
      - Immersion Topic: ${config.topic}.
      - Difficulty: ${config.difficulty}.
      
      Immersion begins now. Greet the user and launch a high-complexity question related to ${config.topic}.`;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          systemInstruction,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsSyncing(false);
            setIsListening(true);
          },
          onmessage: async (m: LiveServerMessage) => {
            if (m.serverContent?.outputTranscription) currentOutputTranscriptionRef.current += m.serverContent.outputTranscription.text;
            else if (m.serverContent?.inputTranscription) currentInputTranscriptionRef.current += m.serverContent.inputTranscription.text;

            if (m.serverContent?.turnComplete) {
              if (currentInputTranscriptionRef.current.trim()) {
                onTranscription({ 
                  id: Math.random().toString(36).substr(2, 9),
                  role: 'user', 
                  text: currentInputTranscriptionRef.current, 
                  timestamp: Date.now() 
                });
              }
              if (currentOutputTranscriptionRef.current.trim()) {
                onTranscription({ 
                  id: Math.random().toString(36).substr(2, 9),
                  role: 'model', 
                  text: currentOutputTranscriptionRef.current, 
                  timestamp: Date.now() 
                });
              }
              currentInputTranscriptionRef.current = '';
              currentOutputTranscriptionRef.current = '';
            }

            const base64Audio = m.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && audioContextRef.current) {
              setIsSpeaking(true);
              const { output, sources } = audioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, output.currentTime);
              const buffer = await decodeAudioData(decodeFromBase64(base64Audio), output, 24000, 1);
              const source = output.createBufferSource();
              source.buffer = buffer;
              source.connect(output.destination);
              source.addEventListener('ended', () => { 
                sources.delete(source); 
                if (sources.size === 0) setIsSpeaking(false); 
              });
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sources.add(source);
            }
          },
          onerror: (e) => {
            if (isActive && isMounted.current) reconnectTimeoutRef.current = window.setTimeout(connectSession, 2000);
          },
          onclose: () => {
            setIsListening(false);
            if (isActive && isMounted.current) reconnectTimeoutRef.current = window.setTimeout(connectSession, 3000);
          }
        }
      });
      sessionPromiseRef.current = sessionPromise;
      await sessionPromise;
    } catch (err: any) {
      setErrorStatus("Connection unstable. Re-linking...");
      setTimeout(connectSession, 5000);
    }
  }, [isActive, config, onTranscription, user]);

  useEffect(() => {
    isMounted.current = true;
    const init = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const AudioCtx = (window.AudioContext || (window as any).webkitAudioContext);
        const inputCtx = new AudioCtx({ sampleRate: 16000 });
        const outputCtx = new AudioCtx({ sampleRate: 24000 });
        audioContextRef.current = { input: inputCtx, output: outputCtx, sources: new Set() };
        const sourceNode = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processor.onaudioprocess = (e) => {
          // Corrected: Solely rely on sessionPromise resolution and remove other condition checks
          sessionPromiseRef.current?.then((session) => {
            const pcmBlob = createBlobFromFloat32(e.inputBuffer.getChannelData(0));
            session.sendRealtimeInput({ media: pcmBlob });
          });
        };
        sourceNode.connect(processor);
        processor.connect(inputCtx.destination);
        connectSession();
      } catch (err: any) { setErrorStatus("Hardware Access Error"); }
    };
    if (isActive) init();
    return () => {
      isMounted.current = false;
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      sessionPromiseRef.current?.then(s => s.close?.());
    };
  }, [isActive, connectSession]);

  return (
    <div className="flex flex-col items-center w-full max-w-sm">
      <AssistantAvatar isSpeaking={isSpeaking} isListening={isListening} isSyncing={isSyncing} />
      {errorStatus && (
        <div className="mt-4 px-4 py-2 bg-rose-500/10 border border-rose-500/20 rounded-full animate-pulse">
           <p className="text-rose-500 text-[8px] font-black uppercase tracking-widest">{errorStatus}</p>
        </div>
      )}
    </div>
  );
};

export default LiveVoiceInterface;
