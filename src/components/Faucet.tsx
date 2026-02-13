import React, { useState, useEffect } from 'react';
import { Droplets, Clock, Gem, CheckCircle, Wallet, ExternalLink, AlertTriangle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { NEURA_TESTNET } from '../config/contract';

export const Faucet: React.FC = () => {
  const { address, userData, faucetCooldown, mintTETH, fetchFaucetCooldown, connectWallet, isCorrectNetwork, setShowNetworkModal } = useStore();
  const [amount, setAmount] = useState('100');
  const [countdown, setCountdown] = useState(faucetCooldown);

  useEffect(() => {
    setCountdown(faucetCooldown);
  }, [faucetCooldown]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => {
        setCountdown((prev) => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [countdown]);

  useEffect(() => {
    if (address && isCorrectNetwork) {
      fetchFaucetCooldown();
    }
  }, [address, isCorrectNetwork, fetchFaucetCooldown]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatNumber = (value: string | undefined, decimals = 4) => {
    if (!value) return '0.0000';
    const num = parseFloat(value);
    return num.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  };

  const handleMint = async () => {
    if (!isCorrectNetwork) {
      setShowNetworkModal(true);
      return;
    }
    await mintTETH(amount);
  };

  if (!address) {
    return (
      <div className="glass-card rounded-2xl p-12 text-center animate-slide-up">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center mx-auto mb-6">
          <Wallet className="w-10 h-10 text-cyan-400" />
        </div>
        <h3 className="text-2xl font-bold mb-3">Connect Your Wallet</h3>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          Connect your wallet to claim free tETH tokens from the faucet
        </p>
        <button onClick={connectWallet} className="btn-primary px-8 py-3 rounded-xl text-white font-semibold">
          Connect Wallet
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-slide-up">
      {/* Network Warning Banner */}
      {!isCorrectNetwork && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-amber-400">Wrong Network Detected</p>
            <p className="text-sm text-amber-400/80">Please switch to Neura Testnet to use the faucet.</p>
          </div>
          <button
            onClick={() => setShowNetworkModal(true)}
            className="px-4 py-2 rounded-lg bg-amber-500/20 text-amber-400 font-semibold hover:bg-amber-500/30 transition-colors"
          >
            Switch Network
          </button>
        </div>
      )}

      {/* Faucet Card */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-8 text-center border-b border-white/5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-6 animate-float">
            <Droplets className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2">tETH Faucet</h2>
          <p className="text-gray-400">Claim free Test Ether tokens for testing on Neura Testnet</p>
        </div>

        <div className="p-8 space-y-6">
          {/* Current Balance */}
          <div className="bg-white/5 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Gem className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Your tETH Balance</p>
                <p className="font-bold font-mono">{formatNumber(userData?.tethBalance)}</p>
              </div>
            </div>
          </div>

          {/* Amount Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-3">Select Amount</label>
            <div className="grid grid-cols-3 gap-3">
              {['10', '50', '100'].map((val) => (
                <button
                  key={val}
                  onClick={() => setAmount(val)}
                  className={`py-3 rounded-xl font-semibold transition-all ${
                    amount === val
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {val} tETH
                </button>
              ))}
            </div>
          </div>

          {/* Cooldown */}
          {countdown > 0 && isCorrectNetwork && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-400" />
              <div>
                <p className="font-semibold text-amber-400">Cooldown Active</p>
                <p className="text-sm text-amber-400/80">
                  Next claim available in {formatTime(countdown)}
                </p>
              </div>
            </div>
          )}

          {/* Mint Button */}
          <button
            onClick={handleMint}
            disabled={countdown > 0 && isCorrectNetwork}
            className="w-full py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:shadow-lg hover:shadow-purple-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {!isCorrectNetwork 
              ? 'Switch to Neura Testnet' 
              : countdown > 0 
                ? `Wait ${formatTime(countdown)}` 
                : `Claim ${amount} tETH`
            }
          </button>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="w-6 h-6 text-emerald-400" />
            <h3 className="font-semibold">How It Works</h3>
          </div>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>• Connect your wallet to Neura Testnet</li>
            <li>• Select the amount of tETH to claim</li>
            <li>• Click claim and confirm the transaction</li>
            <li>• Wait 1 hour between claims</li>
          </ul>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Gem className="w-6 h-6 text-purple-400" />
            <h3 className="font-semibold">About tETH</h3>
          </div>
          <p className="text-sm text-gray-400 mb-4">
            tETH (Test Ether) is an internal ERC20-like token used for testing the lending protocol on Neura Testnet.
          </p>
          <a
            href={NEURA_TESTNET.blockExplorerUrls[0]}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
          >
            View on Explorer <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* ANKR Faucet Info */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="font-semibold mb-4">Need ANKR for Gas?</h3>
        <p className="text-sm text-gray-400 mb-4">
          To interact with the Neura Testnet, you'll need ANKR tokens for gas fees. Visit the official Neura faucet to claim testnet ANKR.
        </p>
        <a
          href="https://www.ankr.com/docs/neura/get-started/faucet/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors"
        >
          <Droplets className="w-4 h-4" />
          Get Testnet ANKR
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
};
