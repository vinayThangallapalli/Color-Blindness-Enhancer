import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ClipboardCheck, CheckCircle2, XCircle, RefreshCcw, ArrowRight, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';

interface Plate {
  id: number;
  imageUrl: string;
  correctAnswer: string;
  description: string;
}

const PLATES: Plate[] = [
  {
    id: 1,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Ishihara_9.png',
    correctAnswer: '74',
    description: 'Normal vision sees 74. Red-green deficiency sees 21.'
  },
  {
    id: 2,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Ishihara_1.png',
    correctAnswer: '12',
    description: 'Everyone should see 12. This is a control plate.'
  },
  {
    id: 3,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/Ishihara_2.png',
    correctAnswer: '8',
    description: 'Normal vision sees 8. Red-green deficiency sees 3.'
  },
  {
    id: 4,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Ishihara_5.png',
    correctAnswer: '5',
    description: 'Normal vision sees 5. Red-green deficiency sees 2.'
  },
  {
    id: 5,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b2/Ishihara_11.png',
    correctAnswer: '6',
    description: 'Normal vision sees 6. Most color blind people cannot see any number.'
  }
];

export default function VisionTest() {
  const [currentStep, setCurrentStep] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [isFinished, setIsFinished] = useState(false);

  const handleNext = () => {
    const newAnswers = [...userAnswers, currentInput];
    setUserAnswers(newAnswers);
    setCurrentInput('');
    
    if (currentStep < PLATES.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsFinished(true);
    }
  };

  const resetTest = () => {
    setCurrentStep(0);
    setUserAnswers([]);
    setCurrentInput('');
    setIsFinished(false);
  };

  const calculateResults = () => {
    let correctCount = 0;
    userAnswers.forEach((ans, i) => {
      if (ans.trim() === PLATES[i].correctAnswer) {
        correctCount++;
      }
    });
    return {
      score: correctCount,
      total: PLATES.length,
      percentage: (correctCount / PLATES.length) * 100
    };
  };

  if (isFinished) {
    const { score, total, percentage } = calculateResults();
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <Card className="rounded-[40px] border-2 border-slate-100 overflow-hidden bg-white shadow-2xl shadow-slate-100">
          <CardContent className="p-12 text-center space-y-8">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto ${percentage === 100 ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
              {percentage === 100 ? <CheckCircle2 size={48} /> : <Info size={48} />}
            </div>
            
            <div className="space-y-2">
              <h2 className="text-4xl font-black text-slate-900">Test Complete</h2>
              <p className="text-slate-500 text-lg">You correctly identified {score} out of {total} plates.</p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between text-sm font-bold text-slate-400 uppercase tracking-widest">
                <span>Accuracy</span>
                <span>{percentage}%</span>
              </div>
              <Progress value={percentage} className="h-4 rounded-full bg-slate-100" />
            </div>

            <div className="pt-8 grid grid-cols-1 gap-4">
              {percentage < 100 && (
                <div className="p-6 rounded-3xl bg-slate-50 text-left space-y-2">
                  <h4 className="font-bold text-slate-900">What does this mean?</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Missing some numbers on the Ishihara plates may indicate a form of color vision deficiency. 
                    This test is for informational purposes only and is not a clinical diagnosis. 
                    We recommend consulting an eye care professional for a comprehensive exam.
                  </p>
                </div>
              )}
              <Button 
                onClick={resetTest} 
                className="h-14 rounded-2xl font-bold text-lg bg-slate-900 hover:bg-slate-800"
              >
                <RefreshCcw className="mr-2" size={20} />
                Retake Test
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentPlate = PLATES[currentStep];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-slate-900">Color Vision Test</h2>
        <p className="text-slate-500">Identify the number hidden in each plate.</p>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
          <span>Plate {currentStep + 1} of {PLATES.length}</span>
          <span>{Math.round(((currentStep) / PLATES.length) * 100)}% Complete</span>
        </div>
        <Progress value={((currentStep) / PLATES.length) * 100} className="h-2 rounded-full bg-slate-100" />
      </div>

      <Card className="rounded-[40px] border-2 border-slate-100 overflow-hidden bg-white shadow-2xl shadow-slate-100">
        <CardContent className="p-8 md:p-12 space-y-8">
          <div className="aspect-square max-w-sm mx-auto rounded-full overflow-hidden border-8 border-slate-50 shadow-inner bg-slate-50 flex items-center justify-center">
            <motion.img 
              key={currentPlate.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              src={currentPlate.imageUrl} 
              alt={`Ishihara Plate ${currentPlate.id}`}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">
                What number do you see?
              </label>
              <Input 
                type="text" 
                placeholder="Enter number (or leave blank if none)" 
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleNext()}
                className="h-14 rounded-2xl border-2 text-center text-2xl font-black tracking-widest focus-visible:ring-blue-500"
                autoFocus
              />
            </div>

            <Button 
              onClick={handleNext} 
              className="w-full h-14 rounded-2xl font-bold text-lg bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-100"
            >
              {currentStep === PLATES.length - 1 ? 'Finish Test' : 'Next Plate'}
              <ArrowRight className="ml-2" size={20} />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-center gap-2 text-slate-400 text-sm italic">
        <Info size={16} />
        <span>If you don't see any number, just click Next.</span>
      </div>
    </div>
  );
}
