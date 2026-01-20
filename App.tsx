
import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import MaterialStore from './components/MaterialStore';
import ProjectSummary from './components/ProjectSummary';
import ChatInterface from './components/ChatInterface';
import { ProjectState, Material, SimpleMachine, CartItem, ChatMessage } from './types';
import { gemini } from './services/geminiService';
import { jsPDF } from 'jspdf';

const STORAGE_KEY = 'carnival_designer_project_v1';

const App: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showCamera, setShowCamera] = useState<number | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Load initial state from LocalStorage
  const [projectState, setProjectState] = useState<ProjectState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved project", e);
      }
    }
    return {
      projectName: '',
      rideName: '',
      budget: 100,
      usedBudget: 0,
      materials: [],
      simpleMachines: [],
      photos: ['', '', '']
    };
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_chat');
    return saved ? JSON.parse(saved) : [
      { role: 'model', text: "Welcome, Lead Designer! I am the Carnival Architect. Ready to design something legendary for the Fun Factory? Tell me your idea, and remember: we need TWO simple machines and we'll keep an eye on that budget!" }
    ];
  });

  const [isTeacherPanelOpen, setIsTeacherPanelOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [isTeacherAuthorized, setIsTeacherAuthorized] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Persistence logic
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projectState));
    localStorage.setItem(STORAGE_KEY + '_chat', JSON.stringify(chatMessages));
    setLastSaved(new Date());
  }, [projectState, chatMessages]);

  const handleAddMaterial = useCallback((material: Material) => {
    setProjectState(prev => {
      const existing = prev.materials.find(m => m.id === material.id);
      let newMaterials: CartItem[];
      
      if (existing) {
        newMaterials = prev.materials.map(m => 
          m.id === material.id ? { ...m, quantity: m.quantity + 1 } : m
        );
      } else {
        newMaterials = [...prev.materials, { ...material, quantity: 1 }];
      }

      const totalCost = newMaterials.reduce((sum, m) => sum + (m.isFree ? 0 : m.price * m.quantity), 0);
      
      return {
        ...prev,
        materials: newMaterials,
        usedBudget: totalCost
      };
    });
  }, []);

  const handleRemoveMaterial = useCallback((id: string) => {
    setProjectState(prev => {
      const existing = prev.materials.find(m => m.id === id);
      if (!existing) return prev;

      let newMaterials: CartItem[];
      if (existing.quantity > 1) {
        newMaterials = prev.materials.map(m => 
          m.id === id ? { ...m, quantity: m.quantity - 1 } : m
        );
      } else {
        newMaterials = prev.materials.filter(m => m.id !== id);
      }

      const totalCost = newMaterials.reduce((sum, m) => sum + (m.isFree ? 0 : m.price * m.quantity), 0);
      
      return {
        ...prev,
        materials: newMaterials,
        usedBudget: totalCost
      };
    });
  }, []);

  const handleToggleMachine = useCallback((machine: SimpleMachine) => {
    setProjectState(prev => ({
      ...prev,
      simpleMachines: prev.simpleMachines.includes(machine)
        ? prev.simpleMachines.filter(m => m !== machine)
        : [...prev.simpleMachines, machine]
    }));
  }, []);

  const handleTeacherAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.toUpperCase() === 'STEAM') {
      setIsTeacherAuthorized(true);
      setPasswordInput('');
    } else {
      alert("Incorrect Teacher Passcode.");
      setPasswordInput('');
    }
  };

  const boostBudget = () => {
    setProjectState(prev => ({ ...prev, budget: prev.budget + 5 }));
  };

  const startCamera = async (index: number) => {
    setShowCamera(index);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Camera access denied or not available.");
      setShowCamera(null);
    }
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current && showCamera !== null) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
        
        setProjectState(prev => {
          const newPhotos = [...prev.photos];
          newPhotos[showCamera] = dataUrl;
          return { ...prev, photos: newPhotos };
        });
        
        stopCamera();
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setShowCamera(null);
  };

  const remainingBudget = useMemo(() => projectState.budget - projectState.usedBudget, [projectState.budget, projectState.usedBudget]);

  const budgetStatus = useMemo(() => {
    if (remainingBudget <= 0) return { label: 'BUDGET: BROKE', color: 'border-red-500 text-red-500 bg-red-50' };
    if (remainingBudget < 25) return { label: 'BUDGET: GETTING LOW', color: 'border-orange-500 text-orange-500 bg-orange-50' };
    return { label: 'BUDGET: ON TRACK', color: 'border-green-500 text-green-500 bg-green-50' };
  }, [remainingBudget]);

  const canFinish = useMemo(() => {
    return (
      projectState.rideName.trim().length > 0 &&
      projectState.photos.every(p => p && p.length > 0) &&
      projectState.simpleMachines.length >= 2
    );
  }, [projectState.rideName, projectState.photos, projectState.simpleMachines]);

  const handleFinishProject = async () => {
    if (!canFinish) return;
    setIsGeneratingPdf(true);
    try {
      // 1. Get Summary from Gemini
      const conversationHistory = chatMessages.map(m => `${m.role.toUpperCase()}: ${m.text}`).join('\n\n');
      const summaryPrompt = `Based on the following conversation history between a student and their Carnival Architect mentor, write a 2-paragraph summary (max 150 words) for the student's project portfolio. Focus on their design choices and engineering logic. Be celebratory.\n\nCONVERSATION:\n${conversationHistory}`;
      
      const summary = await gemini.sendMessage(summaryPrompt);

      // 2. Single Page PDF Layout
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      let y = 20;
      
      // Header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(37, 99, 235);
      doc.text("FINAL DESIGN PORTFOLIO", pageWidth / 2, y, { align: 'center' });
      y += 8;
      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0);
      doc.text(projectState.rideName.toUpperCase(), pageWidth / 2, y, { align: 'center' });
      y += 12;
      
      // Photos Section (One row)
      doc.setFontSize(12);
      doc.text("PROGRESS PHOTOS", margin, y);
      y += 2;
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, y, pageWidth - margin, y);
      y += 8;
      
      const photoWidth = 50;
      let photoX = margin;
      projectState.photos.forEach((photo, i) => {
        if (photo) {
          doc.addImage(photo, 'JPEG', photoX, y, photoWidth, photoWidth);
          doc.setFontSize(7);
          doc.text(`Step ${i + 1}`, photoX + (photoWidth / 2), y + photoWidth + 4, { align: 'center' });
          photoX += photoWidth + 10;
        }
      });
      y += photoWidth + 15;

      // Two Column Layout for the rest
      const splitY = y;
      
      // LEFT COLUMN: Architect Summary
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text("SENSEI'S SUMMARY", margin, splitY);
      y += 2;
      doc.line(margin, y, margin + 100, y);
      y += 8;
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      const summaryLines = doc.splitTextToSize(summary.replace(/\*\*/g, ''), 100);
      doc.text(summaryLines, margin, y);

      // RIGHT COLUMN: Engineering & Receipt
      const rightColX = margin + 110;
      let rightY = splitY;
      
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text("ENGINEERING DETAILS", rightColX, rightY);
      rightY += 2;
      doc.line(rightColX, rightY, pageWidth - margin, rightY);
      rightY += 8;
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.text("MACHINES:", rightColX, rightY);
      doc.setFont('helvetica', 'normal');
      doc.text(projectState.simpleMachines.join(', '), rightColX + 20, rightY);
      rightY += 10;

      doc.setFont('helvetica', 'bold');
      doc.text("PURCHASE RECEIPT:", rightColX, rightY);
      rightY += 6;
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      
      projectState.materials.forEach(item => {
        if (rightY > 280) return; // Prevent footer collision
        const cost = item.isFree ? "FREE" : `$${item.price * item.quantity}`;
        doc.text(`${item.quantity}x ${item.name}`, rightColX + 2, rightY);
        doc.text(cost, pageWidth - margin - 5, rightY, { align: 'right' });
        rightY += 5;
      });
      
      rightY += 4;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text("TOTAL SPENT:", rightColX, rightY);
      doc.text(`$${projectState.usedBudget}`, pageWidth - margin - 5, rightY, { align: 'right' });

      doc.save(`${projectState.rideName.replace(/\s+/g, '_')}_Portfolio.pdf`);
    } catch (err) {
      console.error("PDF Export failed:", err);
      alert("Error generating portfolio. Please try again!");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-100 overflow-hidden text-gray-800">
      {/* Navbar */}
      <nav className="bg-gray-900 text-white p-4 flex justify-between items-center shadow-2xl z-50">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-2 rounded-lg rotate-3 shadow-lg">
            <h1 className="text-2xl md:text-3xl ninja-font leading-none tracking-wider">CARNIVAL DESIGNERS</h1>
          </div>
          <div className="hidden md:block">
            <h2 className="text-lg ninja-font text-blue-400">FUN FACTORY CARNIVAL CORP.</h2>
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Official Architect Terminal</p>
              {lastSaved && (
                <span className="text-[9px] text-green-500 font-bold uppercase animate-pulse">
                  <i className="fas fa-save mr-1"></i> Auto-Saved {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4 md:gap-6">
          <div className="text-right hidden lg:flex items-center gap-4 mr-4">
            <div className="flex flex-col items-end">
              <div className="text-[10px] font-bold text-gray-400 uppercase">Mission Status</div>
              <div className="flex gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${budgetStatus.color}`}>
                  {budgetStatus.label}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${projectState.simpleMachines.length >= 2 ? 'border-blue-500 text-blue-500 bg-blue-50/10' : 'border-yellow-500 text-yellow-500 bg-yellow-50/10'}`}>
                  MACHINES: {projectState.simpleMachines.length}/2
                </span>
              </div>
            </div>

            <button
              onClick={handleFinishProject}
              disabled={!canFinish || isGeneratingPdf}
              className={`px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2 shadow-lg
                ${canFinish && !isGeneratingPdf
                  ? 'bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-white hover:scale-[1.05] active:scale-[0.95]' 
                  : 'bg-gray-700 text-gray-500 cursor-not-allowed'}
              `}
            >
              {isGeneratingPdf ? (
                <><i className="fas fa-circle-notch fa-spin"></i> GENERATING...</>
              ) : (
                <><i className="fas fa-flag-checkered"></i> FINISH PROJECT</>
              )}
            </button>
          </div>

          <div className="relative">
            {!isTeacherAuthorized ? (
              <button 
                onClick={() => setIsTeacherPanelOpen(!isTeacherPanelOpen)}
                className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-gray-700 transition-colors"
              >
                <i className={`fas ${isTeacherPanelOpen ? 'fa-times' : 'fa-lock'} text-xs text-gray-400`}></i>
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-green-900/30 border border-green-500/50 p-1 px-3 rounded-full">
                <span className="text-[10px] font-bold text-green-400">TEACHER ACTIVE</span>
                <button 
                  onClick={boostBudget}
                  className="bg-green-600 hover:bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm"
                >
                  +$5 BOOST
                </button>
                <button onClick={() => setIsTeacherAuthorized(false)} className="text-gray-400 hover:text-white"><i className="fas fa-sign-out-alt text-xs"></i></button>
              </div>
            )}
            {isTeacherPanelOpen && !isTeacherAuthorized && (
              <div className="absolute right-0 mt-2 p-3 bg-gray-800 rounded-xl shadow-2xl border border-gray-700 z-50 w-48">
                <form onSubmit={handleTeacherAuth} className="space-y-2">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Teacher Passcode</p>
                  <input 
                    type="password" 
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-500"
                    placeholder="Enter Passcode"
                  />
                  <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-1 rounded">Verify</button>
                </form>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-4 grid grid-cols-1 md:grid-cols-12 gap-4 overflow-hidden">
        <div className="md:col-span-3 h-full overflow-hidden">
          <MaterialStore 
            onAdd={handleAddMaterial} 
            remainingBudget={remainingBudget}
            totalBudget={projectState.budget}
          />
        </div>

        <div className="md:col-span-6 h-full flex flex-col gap-4 overflow-hidden">
          <div className="bg-white p-3 md:p-4 rounded-xl shadow-lg border-2 border-dashed border-blue-200">
            <h3 className="text-[10px] font-black text-blue-600 uppercase mb-1 tracking-widest">Attraction Designation</h3>
            <input 
              type="text" 
              value={projectState.rideName}
              onChange={(e) => setProjectState(prev => ({ ...prev, rideName: e.target.value }))}
              placeholder="Name your legendary ride..."
              className="w-full bg-blue-50/30 border-b-2 border-blue-100 p-2 text-2xl ninja-font focus:outline-none focus:border-blue-500 placeholder:text-blue-100 transition-colors"
            />
          </div>

          <div className="flex-1 overflow-hidden">
            <ChatInterface 
              projectState={projectState} 
              messages={chatMessages} 
              setMessages={setChatMessages} 
            />
          </div>
        </div>

        <div className="md:col-span-3 h-full overflow-hidden">
          <ProjectSummary 
            state={projectState} 
            onRemoveMaterial={handleRemoveMaterial}
            onToggleMachine={handleToggleMachine}
            onTakePhoto={(idx) => startCamera(idx)}
          />
        </div>
      </main>

      {/* Camera Overlay */}
      {showCamera !== null && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center p-6">
          <div className="w-full max-w-2xl bg-gray-900 rounded-3xl overflow-hidden shadow-2xl relative">
            <video ref={videoRef} autoPlay playsInline className="w-full aspect-video bg-black" />
            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-8">
              <button 
                onClick={stopCamera}
                className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center text-white shadow-lg active:scale-90 transition-transform"
              >
                <i className="fas fa-times text-2xl"></i>
              </button>
              <button 
                onClick={takePhoto}
                className="w-20 h-20 rounded-full bg-white border-8 border-gray-300 flex items-center justify-center text-gray-900 shadow-lg active:scale-90 transition-transform"
              >
                <i className="fas fa-camera text-3xl"></i>
              </button>
            </div>
            <div className="absolute top-6 left-6 right-6 flex justify-between">
               <span className="bg-blue-600 text-white px-4 py-1 rounded-full ninja-font text-lg shadow-lg">STEP {showCamera + 1} CAPTURE</span>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}
    </div>
  );
};

export default App;
