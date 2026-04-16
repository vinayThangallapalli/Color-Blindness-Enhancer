import React from 'react';
import { motion } from 'motion/react';
import { Eye, Image as ImageIcon, Video, ClipboardCheck, Sparkles, ShieldCheck, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface HomeProps {
  onNavigate: (tab: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const features = [
    {
      id: 'image',
      title: 'Image Enhancement',
      description: 'Upload or capture photos to apply advanced Daltonization filters.',
      icon: ImageIcon,
      color: 'bg-blue-500',
      gradient: 'from-blue-500 to-indigo-600',
    },
    {
      id: 'video',
      title: 'Real-time Video',
      description: 'Experience the world with corrected colors using your camera in real-time.',
      icon: Video,
      color: 'bg-emerald-500',
      gradient: 'from-emerald-500 to-teal-600',
    },
    {
      id: 'test',
      title: 'Vision Test',
      description: 'Take a quick Ishihara test to identify potential color vision deficiencies.',
      icon: ClipboardCheck,
      color: 'bg-amber-500',
      gradient: 'from-amber-500 to-orange-600',
    },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center space-y-6 py-12">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-600 text-sm font-bold tracking-wide uppercase shadow-sm border border-blue-100"
        >
          <Sparkles size={16} />
          <span>Advanced Perception Tools</span>
        </motion.div>
        
        <h1 className="text-5xl md:text-7xl font-black tracking-tight text-slate-900 leading-[1.1]">
          See the world in <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-emerald-500 to-indigo-600">
            full spectrum.
          </span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-500 leading-relaxed">
          ChromaView uses scientific Daltonization algorithms to enhance color perception for individuals with Protanopia, Deuteranopia, and Tritanopia.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Button 
            size="lg" 
            className="h-14 px-8 rounded-2xl text-lg font-bold shadow-xl shadow-blue-200 bg-slate-900 hover:bg-slate-800 transition-all hover:scale-105 active:scale-95"
            onClick={() => onNavigate('image')}
          >
            Get Started
          </Button>
          <Button 
            variant="outline" 
            size="lg" 
            className="h-14 px-8 rounded-2xl text-lg font-bold border-2 hover:bg-slate-50 transition-all"
            onClick={() => onNavigate('test')}
          >
            Take the Test
          </Button>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((feature, index) => (
          <motion.div
            key={feature.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 + 0.3 }}
          >
            <Card 
              className="h-full border-2 border-slate-100 hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-100 transition-all cursor-pointer group rounded-3xl overflow-hidden"
              onClick={() => onNavigate(feature.id)}
            >
              <CardHeader className="space-y-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg bg-gradient-to-br ${feature.gradient} group-hover:scale-110 transition-transform`}>
                  <feature.icon size={28} />
                </div>
                <CardTitle className="text-2xl font-bold text-slate-900">{feature.title}</CardTitle>
                <CardDescription className="text-slate-500 text-base leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-blue-600 font-bold text-sm group-hover:translate-x-1 transition-transform">
                  Explore Mode
                  <Zap size={16} className="ml-2" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </section>

      {/* Info Section */}
      <section className="bg-slate-900 rounded-[40px] p-8 md:p-16 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 blur-[100px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/20 blur-[100px] rounded-full" />
        
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold leading-tight">
              Why ChromaView?
            </h2>
            <p className="text-slate-400 text-lg leading-relaxed">
              Color blindness affects approximately 1 in 12 men and 1 in 200 women worldwide. 
              Our tool doesn't just "fix" colors; it intelligently shifts them into the visible 
              spectrum for each specific type of deficiency, preserving as much detail and contrast as possible.
            </p>
            <ul className="space-y-4">
              {[
                'Scientifically accurate Daltonization',
                'Zero-latency real-time video processing',
                'Privacy-focused: All processing happens on your device',
                'Accessible and intuitive user interface',
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-300">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <ShieldCheck size={16} />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="aspect-square rounded-3xl bg-white/5 border border-white/10 p-6 flex flex-col justify-between">
              <span className="text-4xl font-black text-blue-400">8%</span>
              <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">Affected Men</span>
            </div>
            <div className="aspect-square rounded-3xl bg-white/5 border border-white/10 p-6 flex flex-col justify-between">
              <span className="text-4xl font-black text-emerald-400">0.5%</span>
              <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">Affected Women</span>
            </div>
            <div className="col-span-2 aspect-[2/1] rounded-3xl bg-gradient-to-br from-blue-600/20 to-emerald-600/20 border border-white/10 p-8 flex flex-col justify-center gap-2">
              <span className="text-3xl font-black text-white">300M+</span>
              <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">People Worldwide</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
