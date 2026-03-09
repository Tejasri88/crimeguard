import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic, MicOff, Square, Play, Pause, RotateCcw, Download, Loader2, CheckCircle, Globe
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface VoiceRecorderProps {
  onTranscriptionComplete: (text: string, language: string, audioUrl: string, duration: number) => void;
  disabled?: boolean;
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil",
  kn: "Kannada", ml: "Malayalam", mr: "Marathi", bn: "Bengali",
  gu: "Gujarati", pa: "Punjabi", ur: "Urdu", or: "Odia",
};

export default function VoiceRecorder({ onTranscriptionComplete, disabled }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionDone, setTranscriptionDone] = useState(false);
  const [detectedLang, setDetectedLang] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [analyserData, setAnalyserData] = useState<number[]>(new Array(32).fill(0));

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const MAX_DURATION = 300; // 5 minutes

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const startAnalyser = useCallback((stream: MediaStream) => {
    const ctx = new AudioContext();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    source.connect(analyser);
    analyserRef.current = analyser;

    const update = () => {
      if (!analyserRef.current) return;
      const data = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(data);
      setAnalyserData(Array.from(data));
      animFrameRef.current = requestAnimationFrame(update);
    };
    update();
  }, []);

  const stopAnalyser = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    analyserRef.current = null;
    setAnalyserData(new Array(32).fill(0));
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach((t) => t.stop());
        stopAnalyser();
      };

      recorder.start(250);
      setIsRecording(true);
      setIsPaused(false);
      setAudioBlob(null);
      setAudioUrl(null);
      setTranscriptionDone(false);
      setDetectedLang("");
      setElapsed(0);

      startAnalyser(stream);

      timerRef.current = setInterval(() => {
        setElapsed((prev) => {
          if (prev >= MAX_DURATION - 1) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      toast.error("Microphone access denied. Please allow microphone permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
    setIsPaused(false);
  };

  const reRecord = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setElapsed(0);
    setTranscriptionDone(false);
    setDetectedLang("");
  };

  const togglePlayback = () => {
    if (!audioRef.current || !audioUrl) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const downloadAudio = () => {
    if (!audioUrl) return;
    const a = document.createElement("a");
    a.href = audioUrl;
    a.download = `voice-complaint-${Date.now()}.webm`;
    a.click();
  };

  const transcribe = async () => {
    if (!audioBlob) return;
    setIsTranscribing(true);

    try {
      // Upload audio to storage
      const fileName = `voice-${Date.now()}.webm`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("voice-complaints")
        .upload(fileName, audioBlob, { contentType: "audio/webm" });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("voice-complaints")
        .getPublicUrl(fileName);

      const storedUrl = urlData.publicUrl;

      // Use browser's SpeechRecognition for transcription
      // Since we have the audio, we'll use the Web Speech API for live or
      // send to our edge function for AI-powered transcription
      const { data, error } = await supabase.functions.invoke("voice-transcribe", {
        body: { audioUrl: storedUrl, duration: elapsed },
      });

      if (error) throw error;

      const transcription = data.transcription || "";
      const language = data.language || "en";

      setDetectedLang(language);
      setTranscriptionDone(true);
      onTranscriptionComplete(transcription, language, storedUrl, elapsed);
      toast.success(`Voice complaint transcribed successfully! Language: ${LANGUAGE_NAMES[language] || language}`);
    } catch (err: any) {
      console.error("Transcription error:", err);
      // Fallback: use Web Speech API recognition result if available
      toast.error("Transcription failed. Using browser speech recognition as fallback.");
      fallbackBrowserTranscription();
    } finally {
      setIsTranscribing(false);
    }
  };

  const fallbackBrowserTranscription = () => {
    // Use the Web Speech API as fallback
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Speech recognition is not supported in this browser.");
      return;
    }
    toast.info("Please re-record using the live transcription mode for browser-based recognition.");
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      stopAnalyser();
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${isRecording ? "bg-destructive/20" : "bg-primary/20"}`}>
            <Mic className={`h-4 w-4 ${isRecording ? "text-destructive animate-pulse" : "text-primary"}`} />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Voice Complaint</p>
            <p className="text-[10px] text-muted-foreground">Record in any Indian language</p>
          </div>
        </div>
        {detectedLang && (
          <div className="flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1">
            <Globe className="h-3 w-3 text-success" />
            <span className="text-[10px] font-medium text-success">{LANGUAGE_NAMES[detectedLang] || detectedLang}</span>
          </div>
        )}
      </div>

      {/* Waveform Visualization */}
      {isRecording && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="flex items-end justify-center gap-[2px] h-12 px-2"
        >
          {analyserData.map((v, i) => (
            <motion.div
              key={i}
              className="w-1.5 rounded-full bg-primary"
              animate={{ height: Math.max(3, (v / 255) * 48) }}
              transition={{ duration: 0.05 }}
            />
          ))}
        </motion.div>
      )}

      {/* Timer */}
      {(isRecording || audioBlob) && (
        <div className="flex items-center justify-center gap-3">
          {isRecording && <span className="h-2.5 w-2.5 rounded-full bg-destructive animate-pulse" />}
          <span className="font-mono text-lg font-bold text-foreground">{formatTime(elapsed)}</span>
          <span className="text-xs text-muted-foreground">/ {formatTime(MAX_DURATION)}</span>
        </div>
      )}

      {/* Progress bar during recording */}
      {isRecording && (
        <div className="h-1 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full bg-destructive rounded-full"
            style={{ width: `${(elapsed / MAX_DURATION) * 100}%` }}
          />
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        {!isRecording && !audioBlob && (
          <Button
            type="button"
            onClick={startRecording}
            disabled={disabled}
            className="gap-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
          >
            <Mic className="h-4 w-4" /> Start Recording
          </Button>
        )}

        {isRecording && (
          <Button
            type="button"
            onClick={stopRecording}
            variant="destructive"
            className="gap-2"
          >
            <Square className="h-4 w-4" /> Stop Recording
          </Button>
        )}

        {audioBlob && !isRecording && (
          <>
            <Button type="button" onClick={togglePlayback} variant="outline" size="sm" className="gap-1.5">
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? "Pause" : "Play"}
            </Button>
            <Button type="button" onClick={reRecord} variant="outline" size="sm" className="gap-1.5">
              <RotateCcw className="h-3.5 w-3.5" /> Re-record
            </Button>
            <Button type="button" onClick={downloadAudio} variant="outline" size="sm" className="gap-1.5">
              <Download className="h-3.5 w-3.5" /> Download
            </Button>
            {!transcriptionDone && (
              <Button
                type="button"
                onClick={transcribe}
                disabled={isTranscribing}
                className="gap-1.5 bg-primary hover:bg-primary/90"
              >
                {isTranscribing ? (
                  <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Transcribing...</>
                ) : (
                  <><CheckCircle className="h-3.5 w-3.5" /> Transcribe & Add</>
                )}
              </Button>
            )}
            {transcriptionDone && (
              <span className="flex items-center gap-1 text-xs text-success font-medium">
                <CheckCircle className="h-3.5 w-3.5" /> Transcribed
              </span>
            )}
          </>
        )}
      </div>

      {/* Hidden audio element for playback */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => setIsPlaying(false)}
          className="hidden"
        />
      )}
    </div>
  );
}
