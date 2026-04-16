import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Camera, Zap, Download, RefreshCcw, Check, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { DeficiencyType, daltonize } from '@/lib/color-correction';
import { toast } from 'sonner';

export default function ImageEnhancer() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [deficiency, setDeficiency] = useState<DeficiencyType>('deuteranopia');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setOriginalImage(event.target?.result as string);
        setProcessedImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      toast.error('Could not access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      setIsCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setOriginalImage(dataUrl);
        setProcessedImage(null);
        stopCamera();
      }
    }
  };

  const [strength, setStrength] = useState(1.0);

  const processImage = () => {
    if (!originalImage || !canvasRef.current) return;

    setIsProcessing(true);
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      // Pass strength to daltonize if I update the signature, or just use it here
      // I'll update the daltonize signature to accept strength
      daltonize(imageData.data, deficiency, strength);
      ctx.putImageData(imageData, 0, 0);

      setProcessedImage(canvas.toDataURL('image/png'));
      setIsProcessing(false);
      toast.success('Image enhanced successfully!');
    };
    img.src = originalImage;
  };

  const downloadImage = () => {
    if (!processedImage) return;
    const link = document.createElement('a');
    link.href = processedImage;
    link.download = `chromaview-${deficiency}.png`;
    link.click();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Image Enhancement</h2>
          <p className="text-slate-500">Upload or capture a photo to see it through corrected eyes.</p>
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
            onClick={processImage} 
            disabled={!originalImage || isProcessing}
            className="h-11 px-6 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-100"
          >
            {isProcessing ? <RefreshCcw className="animate-spin mr-2" size={18} /> : <Zap className="mr-2" size={18} />}
            Enhance
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Card */}
        <Card className="rounded-[32px] border-2 border-slate-100 overflow-hidden bg-white shadow-xl shadow-slate-100">
          <CardHeader className="border-b border-slate-50 bg-slate-50/50">
            <CardTitle className="text-lg flex items-center gap-2">
              <Upload size={20} className="text-blue-500" />
              Source Image
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="aspect-video bg-slate-100 relative flex items-center justify-center overflow-hidden">
              {isCameraActive ? (
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />
              ) : originalImage ? (
                <img src={originalImage} alt="Original" className="w-full h-full object-contain" />
              ) : (
                <div className="text-center space-y-4 p-8">
                  <div className="w-20 h-20 rounded-3xl bg-white shadow-md flex items-center justify-center mx-auto text-slate-300">
                    <ImageIcon size={40} />
                  </div>
                  <p className="text-slate-400 font-medium">No image selected</p>
                </div>
              )}

              {/* Controls overlay */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
                {isCameraActive ? (
                  <Button onClick={capturePhoto} className="rounded-full w-14 h-14 bg-white text-slate-900 hover:bg-slate-100 shadow-xl">
                    <Camera size={24} />
                  </Button>
                ) : (
                  <>
                    <Button 
                      variant="secondary" 
                      className="rounded-full h-12 px-6 font-bold shadow-lg"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={18} className="mr-2" />
                      Upload
                    </Button>
                    <Button 
                      variant="secondary" 
                      className="rounded-full h-12 px-6 font-bold shadow-lg"
                      onClick={startCamera}
                    >
                      <Camera size={18} className="mr-2" />
                      Camera
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Output Card */}
        <Card className="rounded-[32px] border-2 border-slate-100 overflow-hidden bg-white shadow-xl shadow-slate-100">
          <CardHeader className="border-b border-slate-50 bg-slate-50/50 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap size={20} className="text-emerald-500" />
              Enhanced Result
            </CardTitle>
            {processedImage && (
              <Button variant="ghost" size="sm" onClick={downloadImage} className="rounded-lg font-bold text-blue-600">
                <Download size={18} className="mr-2" />
                Save
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-0">
            <div className="aspect-video bg-slate-100 relative flex items-center justify-center overflow-hidden">
              {processedImage ? (
                <img src={processedImage} alt="Processed" className="w-full h-full object-contain" />
              ) : (
                <div className="text-center space-y-4 p-8">
                  <div className="w-20 h-20 rounded-3xl bg-white shadow-md flex items-center justify-center mx-auto text-slate-300">
                    <Zap size={40} />
                  </div>
                  <p className="text-slate-400 font-medium">Enhanced image will appear here</p>
                </div>
              )}
              
              {isProcessing && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                  <div className="flex flex-col items-center gap-4">
                    <RefreshCcw className="animate-spin text-blue-600" size={40} />
                    <span className="font-bold text-slate-900">Applying Daltonization...</span>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept="image/*" 
        className="hidden" 
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Info Card */}
      <Card className="rounded-3xl border-none bg-blue-50/50 p-6">
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <AlertCircle size={20} />
          </div>
          <div className="space-y-1">
            <h4 className="font-bold text-slate-900">How it works</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our algorithm simulates your specific color deficiency in the LMS color space, 
              calculates the "lost" information, and shifts those details into the channels you can perceive. 
              This increases contrast between colors that would otherwise look identical.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
