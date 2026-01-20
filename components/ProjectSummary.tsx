
import React, { useState } from 'react';
import { ProjectState, SimpleMachine } from '../types';

interface ProjectSummaryProps {
  state: ProjectState;
  onRemoveMaterial: (id: string) => void;
  onToggleMachine: (machine: SimpleMachine) => void;
  onTakePhoto: (index: number) => void;
}

const ProjectSummary: React.FC<ProjectSummaryProps> = ({ 
  state, 
  onRemoveMaterial, 
  onToggleMachine, 
  onTakePhoto
}) => {
  const machines = Object.values(SimpleMachine);
  const [machinesExpanded, setMachinesExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl shadow-lg p-4 h-full flex flex-col space-y-4">
      {/* Header with Basic Stats */}
      <div>
        <h2 className="text-2xl text-blue-700 mb-1 flex items-center gap-2 ninja-font">
          <i className="fas fa-scroll"></i> PROJECT SCROLL
        </h2>
        <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex justify-between">
          <span>{state.simpleMachines.length}/2 Machines</span>
          <span className={state.usedBudget > state.budget ? 'text-red-500' : 'text-green-600'}>
            ${state.usedBudget} Spent
          </span>
        </div>
      </div>

      {/* Simple Machines Tracker - Collapsible Dropdown Style */}
      <section className="border-2 border-gray-50 rounded-lg overflow-hidden">
        <button 
          onClick={() => setMachinesExpanded(!machinesExpanded)}
          className="w-full p-3 bg-gray-50 hover:bg-gray-100 flex justify-between items-center transition-colors"
        >
          <span className="text-xs font-black text-gray-700 uppercase flex items-center gap-2">
            <i className="fas fa-cog text-blue-500"></i> Simple Machines
          </span>
          <div className="flex items-center gap-3">
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${state.simpleMachines.length >= 2 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
              {state.simpleMachines.length}/2
            </span>
            <i className={`fas fa-chevron-${machinesExpanded ? 'up' : 'down'} text-gray-400 text-[10px]`}></i>
          </div>
        </button>
        
        {machinesExpanded && (
          <div className="p-2 grid grid-cols-2 gap-1.5 bg-white border-t border-gray-100">
            {machines.map((m) => {
              const isActive = state.simpleMachines.includes(m);
              return (
                <button
                  key={m}
                  onClick={() => onToggleMachine(m)}
                  className={`text-[9px] p-2 rounded-md border text-left transition-all flex items-center gap-1.5
                    ${isActive 
                      ? 'bg-blue-600 border-blue-600 text-white font-bold' 
                      : 'bg-gray-50 border-gray-100 text-gray-500 hover:border-blue-300'}
                  `}
                >
                  <i className={`fas ${isActive ? 'fa-check-circle' : 'fa-circle'} text-[8px]`}></i>
                  {m}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Designer Receipt / Materials List */}
      <section className="flex-1 overflow-hidden flex flex-col min-h-0">
        <h3 className="text-[10px] font-black text-gray-400 uppercase mb-2 border-b pb-1 tracking-wider text-center">
          Designer Receipt
        </h3>
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-1.5 pr-1">
          {state.materials.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-40">
              <i className="fas fa-shopping-cart text-3xl mb-2"></i>
              <p className="text-xs italic">Inventory is empty</p>
            </div>
          ) : (
            state.materials.map((item) => (
              <div key={item.id} className="flex justify-between items-center text-[10px] group border-b border-gray-50 pb-1">
                <span className="text-gray-700 truncate max-w-[120px]">
                  <span className="font-bold text-gray-900 bg-gray-100 px-1 rounded mr-1">{item.quantity}x</span> {item.name}
                </span>
                <div className="flex items-center gap-2">
                  <span className={`font-mono font-bold ${item.isFree ? 'text-green-600' : 'text-gray-500'}`}>
                    {item.isFree ? '$0' : `$${item.price * item.quantity}`}
                  </span>
                  <button 
                    onClick={() => onRemoveMaterial(item.id)}
                    className="text-red-300 hover:text-red-500 transition-colors"
                  >
                    <i className="fas fa-minus-circle"></i>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Progress Photos */}
      <section className="pt-2 border-t border-gray-100">
        <h3 className="text-[10px] font-black text-blue-600 uppercase mb-2 flex items-center gap-2">
          <i className="fas fa-camera"></i> Progress Photos
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {state.photos.map((photo, index) => (
            <div 
              key={index} 
              className={`aspect-square relative group bg-gray-50 rounded-lg overflow-hidden border transition-all cursor-pointer shadow-sm
                ${photo ? 'border-green-200' : 'border-gray-100 hover:border-blue-400'}`}
              onClick={() => onTakePhoto(index)}
            >
              {photo ? (
                <>
                  <img src={photo} alt={`Step ${index + 1}`} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[8px] font-bold uppercase transition-opacity">
                    Retake
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 hover:text-blue-400">
                  <i className="fas fa-plus text-sm mb-0.5"></i>
                  <span className="text-[7px] font-black uppercase">S{index + 1}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer Total */}
      <div className="pt-2 flex justify-between font-bold text-xl ninja-font border-t-2 border-dashed border-gray-200">
        <span className="text-gray-400 text-sm self-center">TOTAL SPENT</span>
        <span className={state.usedBudget > state.budget ? 'text-red-600' : 'text-gray-900'}>
          ${state.usedBudget}
        </span>
      </div>
    </div>
  );
};

export default ProjectSummary;
