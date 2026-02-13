import React from 'react';
import { BarChart3, ArrowDownToLine, ArrowUpFromLine, Briefcase, Droplets } from 'lucide-react';
import { useStore } from '../store/useStore';

const tabs = [
  { id: 'markets' as const, label: 'Markets', icon: BarChart3 },
  { id: 'supply' as const, label: 'Supply', icon: ArrowDownToLine },
  { id: 'borrow' as const, label: 'Borrow', icon: ArrowUpFromLine },
  { id: 'portfolio' as const, label: 'Portfolio', icon: Briefcase },
  { id: 'faucet' as const, label: 'Faucet', icon: Droplets },
];

export const Navigation: React.FC = () => {
  const { activeTab, setActiveTab } = useStore();

  return (
    <nav className="glass-card rounded-2xl p-2 mb-8">
      <div className="flex gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all ${
                isActive
                  ? 'tab-active text-white'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
