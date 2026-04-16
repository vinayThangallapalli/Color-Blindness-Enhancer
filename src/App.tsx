import React, { useState } from 'react';
import Layout from './components/Layout';
import Home from './components/Home';
import ImageEnhancer from './components/ImageEnhancer';
import VideoEnhancer from './components/VideoEnhancer';
import VisionTest from './components/VisionTest';
import { Toaster } from '@/components/ui/sonner';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Home onNavigate={setActiveTab} />;
      case 'image':
        return <ImageEnhancer />;
      case 'video':
        return <VideoEnhancer />;
      case 'test':
        return <VisionTest />;
      default:
        return <Home onNavigate={setActiveTab} />;
    }
  };

  return (
    <>
      <Layout activeTab={activeTab} onTabChange={setActiveTab}>
        {renderContent()}
      </Layout>
      <Toaster position="top-center" expand={true} richColors />
    </>
  );
}
