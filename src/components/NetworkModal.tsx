import React from 'react';
import { AlertTriangle, X, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import { NEURA_TESTNET } from '../config/contract';

export const NetworkModal: React.FC = () => {
  const { showNetworkModal, setShowNetworkModal, switchToNeura, chainId } = useStore();

  if (!showNetworkModal) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={() => setShowNetworkModal(false)}
      />
      
      {/* Modal */}
      <div className="relative glass-card rounded-2xl p-8 max-w-md w-full animate-slide-up">
        {/* Close button */}
        <button
          onClick={() => setShowNetworkModal(false)}
          className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5 text-gray-400" />
        </button>

        {/* Icon */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-red-500/20 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-amber-400" />
        </div>

        {/* Content */}
        <h2 className="text-2xl font-bold text-center mb-2">Wrong Network</h2>
        <p className="text-gray-400 text-center mb-6">
          Please switch to Neura Testnet to use this dApp. Your current network is not supported.
        </p>

        {/* Network Info */}
        <div className="bg-white/5 rounded-xl p-4 mb-6 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400">Current Chain ID:</span>
            <span className="font-mono text-red-400">{chainId || 'Unknown'}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400">Required Chain ID:</span>
            <span className="font-mono text-emerald-400">{NEURA_TESTNET.chainId}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400">Network Name:</span>
            <span className="text-white">{NEURA_TESTNET.chainName}</span>
          </div>
        </div>

        {/* Switch Button */}
        <button
          onClick={switchToNeura}
          className="w-full btn-primary py-4 rounded-xl text-white font-semibold flex items-center justify-center gap-2"
        >
          <Zap className="w-5 h-5" />
          Switch to Neura Testnet
        </button>

        <p className="text-xs text-gray-500 text-center mt-4">
          This will prompt your wallet to switch networks. If Neura Testnet is not added, it will be added automatically.
        </p>
      </div>
    </div>
  );
};
