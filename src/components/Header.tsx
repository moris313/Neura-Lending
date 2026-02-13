import React from 'react';
import { Wallet, ChevronDown, ExternalLink, Copy, LogOut, Zap, RefreshCw } from 'lucide-react';
import { useStore } from '../store/useStore';
import { NEURA_TESTNET } from '../config/contract';

export const Header: React.FC = () => {
  const { 
    address, 
    isConnecting, 
    chainId, 
    connectWallet, 
    disconnectWallet, 
    switchToNeura, 
    addToast,
    isCorrectNetwork,
    refreshAllData,
    setShowNetworkModal,
  } = useStore();
  const [showDropdown, setShowDropdown] = React.useState(false);

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      addToast({ type: 'success', title: 'Copied', message: 'Address copied to clipboard' });
    }
  };

  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  return (
    <header className="glass fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -inset-1 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl blur opacity-30 animate-pulse-glow" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">Neura Lending</h1>
              <p className="text-xs text-gray-500">DeFi on Neura Testnet</p>
            </div>
          </div>

          {/* Wallet Connection */}
          <div className="flex items-center gap-3">
            {/* Refresh Button */}
            {address && isCorrectNetwork && (
              <button
                onClick={refreshAllData}
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/50 transition-all"
                title="Refresh all data"
              >
                <RefreshCw className="w-5 h-5 text-gray-400" />
              </button>
            )}

            {/* Network Badge */}
            {address && (
              <button
                onClick={() => isCorrectNetwork ? null : setShowNetworkModal(true)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isCorrectNetwork
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 cursor-pointer'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${isCorrectNetwork ? 'bg-emerald-400' : 'bg-red-400'} animate-pulse`} />
                {isCorrectNetwork ? 'Neura Testnet' : 'Wrong Network'}
                {!isCorrectNetwork && <span className="text-xs">(Click to switch)</span>}
              </button>
            )}

            {/* Connect/Account Button */}
            {!address ? (
              <button
                onClick={connectWallet}
                disabled={isConnecting}
                className="btn-primary flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-semibold"
              >
                <Wallet className="w-5 h-5" />
                {isConnecting ? 'Connecting...' : 'Connect Wallet'}
              </button>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/50 transition-all"
                >
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{address.slice(2, 4).toUpperCase()}</span>
                  </div>
                  <span className="font-mono text-sm">{formatAddress(address)}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown */}
                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-56 glass-card rounded-xl overflow-hidden animate-slide-up">
                    <div className="p-3 border-b border-white/5">
                      <p className="text-xs text-gray-500 mb-1">Connected Wallet</p>
                      <p className="font-mono text-sm">{formatAddress(address)}</p>
                      <p className="text-xs text-gray-500 mt-1">Chain ID: {chainId}</p>
                    </div>
                    <div className="p-2">
                      <button
                        onClick={copyAddress}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
                      >
                        <Copy className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">Copy Address</span>
                      </button>
                      <a
                        href={`${NEURA_TESTNET.blockExplorerUrls[0]}/address/${address}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">View on Explorer</span>
                      </a>
                      {!isCorrectNetwork && (
                        <button
                          onClick={() => {
                            switchToNeura();
                            setShowDropdown(false);
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-amber-500/10 text-amber-400 transition-colors"
                        >
                          <Zap className="w-4 h-4" />
                          <span className="text-sm">Switch to Neura</span>
                        </button>
                      )}
                      <button
                        onClick={() => {
                          disconnectWallet();
                          setShowDropdown(false);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span className="text-sm">Disconnect</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
