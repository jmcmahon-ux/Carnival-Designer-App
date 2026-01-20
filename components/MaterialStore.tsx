
import React from 'react';
import { OFFICIAL_PRICES } from '../constants';
import { Material } from '../types';

interface MaterialStoreProps {
  onAdd: (material: Material) => void;
  remainingBudget: number;
  totalBudget: number;
}

const MaterialStore: React.FC<MaterialStoreProps> = ({ onAdd, remainingBudget, totalBudget }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-4 h-full flex flex-col">
      <h2 className="text-2xl text-blue-600 mb-4 flex items-center gap-2 ninja-font">
        <i className="fas fa-store"></i> Supply Shop
      </h2>
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
        {OFFICIAL_PRICES.map((item) => (
          <div 
            key={item.id}
            className={`group p-3 rounded-lg border flex items-center justify-between transition-all hover:border-blue-400 ${item.isFree ? 'bg-green-50 border-green-200' : 'bg-white border-gray-100'}`}
          >
            <div>
              <p className="font-bold text-gray-800 text-sm">{item.name}</p>
              <p className={`text-xs ${item.isFree ? 'text-green-600 font-bold' : 'text-gray-500'}`}>
                {item.isFree ? 'FREE!' : `$${item.price}`}
              </p>
            </div>
            <button
              onClick={() => onAdd(item)}
              disabled={!item.isFree && remainingBudget < item.price}
              className={`px-3 py-1 rounded-full text-white text-[10px] font-bold transition-all shadow-sm
                ${item.isFree 
                  ? 'bg-green-500 hover:bg-green-600' 
                  : remainingBudget >= item.price 
                    ? 'bg-blue-500 hover:bg-blue-600' 
                    : 'bg-gray-300 cursor-not-allowed'}
              `}
            >
              Add
            </button>
          </div>
        ))}
      </div>
      <div className="mt-4 p-3 bg-gray-900 rounded-lg text-white">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-gray-400">Budget Limit</p>
            <p className="text-sm font-bold text-blue-400">${totalBudget}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-gray-400">Available</p>
            <p className={`text-xl font-bold ${remainingBudget < 10 ? 'text-red-400' : 'text-green-400'}`}>
              ${remainingBudget}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaterialStore;
