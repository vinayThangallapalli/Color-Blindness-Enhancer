import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Video, Zap, Play, Square, Camera, AlertCircle, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { DeficiencyType, daltonize } from '@/lib/color-correction';
import { toast } from 'sonner';

export default function VideoEnhancer() {
  const [deficiency, setDeficiency] = useState<DeficiencyType>('deuteranopia');
  const [strength, setStrength] = useState(1.0);
  const [isActive, setIsActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();

  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const startRecording = () => {
    if (!canvasRef.current) return;
    
    recordedChunksRef.current = [];
    const stream = canvasRef.current.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        recordedChunksRef.current.push(e.data);
      }
    };
    
    recorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chromaview-recording-${deficiency}.webm`;
      a.click();
      toast.success('Recording saved!');
    };
    
    recorder.start();
    mediaRecorderRef.current = recorder;
    setIsRecording(true);
    toast.info('Recording started...');
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const startStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 640 },
          height: { ideal: 480 }
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsActive(true);
        setIsProcessing(true);
      }
    } catch (err) {
      toast.error('Could not access camera. Please check permissions.');
    }
  };

  const stopStream = () => {
    if (isRecording) stopRecording();
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      setIsActive(false);
      setIsProcessing(false);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    }
  };

  const processFrame = () => {
    if (!isProcessing || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (ctx && video.readyState === video.HAVE_ENOUGH_DATA) {
      // Set canvas size to match video if needed
      if (canvas.width !== video.videoWidth) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      daltonize(imageData.data, deficiency, strength);
      ctx.putImageData(imageData, 0, 0);
    }

    requestRef.current = requestAnimationFrame(processFrame);
  };

  useEffect(() => {
    if (isProcessing) {
      requestRef.current = requestAnimationFrame(processFrame);
    }
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [isProcessing, deficiency]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Real-time Video</h2>
          <p className="text-slate-500">Correct your vision in real-time using your camera.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Correction Strength</span>
            <div className="flex items-center gap-3 w-48">
              <Slider 
                value={[strength]} 
                onValueChange={(v) => setStrength(v[0])} 
                max={2.0} 
                step={0.1} 
                className="py-2"
              />
              <span className="text-xs font-bold text-slate-600 w-8">{Math.round(strength * 100)}%</span>
            </div>
          </div>

          <Select value={deficiency} onValueChange={(v) => setDeficiency(v as DeficiencyType)}>
            <SelectTrigger className="w-[180px] h-11 rounded-xl border-2 font-bold">
              <SelectValue placeholder="Deficiency Type" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="protanopia">Protanopia</SelectItem>
              <SelectItem value="deuteranopia">Deuteranopia</SelectItem>
              <SelectItem value="tritanopia">Tritanopia</SelectItem>
              <SelectItem value="hybrid">Hybrid</SelectItem>
            </SelectContent>
          </Select>
          
          <Button 
            onClick={isActive ? stopStream : startStream} 
            variant={isActive ? "destructive" : "default"}
            className={`h-11 px-6 rounded-xl font-bold shadow-lg ${!isActive ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' : ''}`}
          >
            {isActive ? <Square className="mr-2" size={18} /> : <Play className="mr-2" size={18} />}
            {isActive ? 'Stop' : 'Start Camera'}
          </Button>

          {isActive && (
            <Button
              onClick={isRecording ? stopRecording : startRecording}
              variant={isRecording ? "destructive" : "outline"}
              className={`h-11 px-6 rounded-xl font-bold border-2 ${isRecording ? 'animate-pulse' : ''}`}
            >
              <div className={`w-3 h-3 rounded-full mr-2 ${isRecording ? 'bg-white' : 'bg-red-500'}`} />
              {isRecording ? 'Stop Recording' : 'Record'}
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Normal View */}
        <Card className="rounded-[32px] border-2 border-slate-100 overflow-hidden bg-white shadow-xl shadow-slate-100">
          <CardHeader className="border-b border-slate-50 bg-slate-50/50">
            <CardTitle className="text-lg flex items-center gap-2">
              <Video size={20} className="text-slate-400" />
              Normal View
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="aspect-video bg-slate-900 relative flex items-center justify-center overflow-hidden">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted
                className={`w-full h-full object-cover ${isActive ? 'opacity-100' : 'opacity-0'}`}
              />
              {!isActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 space-y-4">
                  <Camera size={48} className="opacity-20" />
                  <p className="font-medium">Camera inactive</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Corrected View */}
        <Card className="rounded-[32px] border-2 border-slate-100 overflow-hidden bg-white shadow-xl shadow-slate-100">
          <CardHeader className="border-b border-slate-50 bg-slate-50/50">
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap size={20} className="text-emerald-500" />
              Corrected View
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="aspect-video bg-slate-900 relative flex items-center justify-center overflow-hidden">
              <canvas 
                ref={canvasRef} 
                className={`w-full h-full object-cover ${isActive ? 'opacity-100' : 'opacity-0'}`}
              />
              {!isActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 space-y-4">
                  <Zap size={48} className="opacity-20" />
                  <p className="font-medium">Start camera to see correction</p>
                </div>
              )}
              {isActive && isProcessing && (
                <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Correction
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Warning/Info */}
      <Card className="rounded-3xl border-none bg-amber-50/50 p-6">
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <AlertCircle size={20} />
          </div>
          <div className="space-y-1">
            <h4 className="font-bold text-slate-900">Performance Note</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Real-time processing is computationally intensive. If you experience lag, 
              try closing other browser tabs or using a device with a faster processor. 
              The correction is applied frame-by-frame directly in your browser.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
