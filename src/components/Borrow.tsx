import React, { useState } from 'react';
import { ArrowUpFromLine, Coins, Gem, AlertTriangle, Shield, Wallet } from 'lucide-react';
import { useStore } from '../store/useStore';

export const Borrow: React.FC = () => {
  const { 
    address, 
    userData, 
    borrowANKR, 
    borrowTETH, 
    repayANKR, 
    repayTETH, 
    connectWallet, 
    setActiveTab,
    isCorrectNetwork,
    setShowNetworkModal,
  } = useStore();
  const [selectedAsset, setSelectedAsset] = useState<'ANKR' | 'tETH'>('ANKR');
  const [amount, setAmount] = useState('');
  const [isRepay, setIsRepay] = useState(false);

  const formatNumber = (value: string | undefined, decimals = 4) => {
    if (!value) return '0.0000';
    const num = parseFloat(value);
    return num.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  };

  const hasSupply = parseFloat(userData?.totalCollateral || '0') > 0;

  const getMaxAmount = () => {
    if (!userData) return '0';
    if (isRepay) {
      const debt = selectedAsset === 'ANKR' ? userData.debtANKR : userData.debtTETH;
      const balance = selectedAsset === 'ANKR' ? userData.ankrBalance : userData.tethBalance;
      return Math.min(parseFloat(debt), parseFloat(balance)).toString();
    }
    return userData.borrowLimit;
  };

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) return;
    if (!isCorrectNetwork) {
      setShowNetworkModal(true);
      return;
    }

    if (isRepay) {
      if (selectedAsset === 'ANKR') {
        await repayANKR(amount);
      } else {
        await repayTETH(amount);
      }
    } else {
      if (selectedAsset === 'ANKR') {
        await borrowANKR(amount);
      } else {
        await borrowTETH(amount);
      }
    }
    setAmount('');
  };

  const isButtonDisabled = () => {
    if (!address) return true;
    if (!isCorrectNetwork) return false; // Allow click to show network modal
    if (!amount || parseFloat(amount) <= 0) return true;
    if (parseFloat(amount) > parseFloat(getMaxAmount())) return true;
    if (!isRepay && !hasSupply) return true;
    return false;
  };

  if (!address) {
    return (
      <div className="glass-card rounded-2xl p-12 text-center animate-slide-up">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-500/20 flex items-center justify-center mx-auto mb-6">
          <Wallet className="w-10 h-10 text-orange-400" />
        </div>
        <h3 className="text-2xl font-bold mb-3">Connect Your Wallet</h3>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          Connect your wallet to borrow assets against your collateral on Neura Lending
        </p>
        <button onClick={connectWallet} className="btn-primary px-8 py-3 rounded-xl text-white font-semibold">
          Connect Wallet
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-slide-up">
      {/* Network Warning Banner */}
      {!isCorrectNetwork && (
        <div className="lg:col-span-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-amber-400">Wrong Network Detected</p>
            <p className="text-sm text-amber-400/80">Please switch to Neura Testnet to supply and borrow assets.</p>
          </div>
          <button
            onClick={() => setShowNetworkModal(true)}
            className="px-4 py-2 rounded-lg bg-amber-500/20 text-amber-400 font-semibold hover:bg-amber-500/30 transition-colors"
          >
            Switch Network
          </button>
        </div>
      )}

      {/* Borrow Form */}
      <div className="lg:col-span-2">
        <div className="glass-card rounded-2xl overflow-hidden">
          {/* Toggle */}
          <div className="flex border-b border-white/5">
            <button
              onClick={() => setIsRepay(false)}
              className={`flex-1 py-4 text-center font-semibold transition-colors ${
                !isRepay ? 'bg-orange-500/10 text-orange-400 border-b-2 border-orange-500' : 'text-gray-400 hover:text-white'
              }`}
            >
              Borrow
            </button>
            <button
              onClick={() => setIsRepay(true)}
              className={`flex-1 py-4 text-center font-semibold transition-colors ${
                isRepay ? 'bg-emerald-500/10 text-emerald-400 border-b-2 border-emerald-500' : 'text-gray-400 hover:text-white'
              }`}
            >
              Repay
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* No Supply Warning */}
            {!isRepay && !hasSupply && isCorrectNetwork && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-400">No Collateral Supplied</p>
                  <p className="text-sm text-amber-400/80 mt-1">
                    You must supply collateral before you can borrow. Your borrow limit equals your total supply.
                  </p>
                  <button
                    onClick={() => setActiveTab('supply')}
                    className="mt-3 px-4 py-2 rounded-lg bg-amber-500/20 text-amber-400 text-sm font-semibold hover:bg-amber-500/30 transition-colors"
                  >
                    Go to Supply
                  </button>
                </div>
              </div>
            )}

            {/* Asset Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-3">Select Asset</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setSelectedAsset('ANKR')}
                  className={`p-4 rounded-xl border transition-all ${
                    selectedAsset === 'ANKR'
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                      <Coins className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold">ANKR</p>
                      <p className="text-sm text-gray-400">Native Token</p>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => setSelectedAsset('tETH')}
                  className={`p-4 rounded-xl border transition-all ${
                    selectedAsset === 'tETH'
                      ? 'border-purple-500 bg-purple-500/10'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                      <Gem className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold">tETH</p>
                      <p className="text-sm text-gray-400">Test Ether</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Amount Input */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-400">Amount</label>
                <span className="text-sm text-gray-400">
                  {isRepay ? 'Debt' : 'Borrow Limit'}: {formatNumber(getMaxAmount())} {selectedAsset}
                </span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.0"
                  disabled={!isRepay && !hasSupply && isCorrectNetwork}
                  className="input-field w-full px-4 py-4 rounded-xl text-xl font-mono pr-24 disabled:opacity-50"
                />
                <button
                  onClick={() => setAmount(getMaxAmount())}
                  disabled={!isRepay && !hasSupply && isCorrectNetwork}
                  className="absolute right-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-purple-500/20 text-purple-400 text-sm font-semibold hover:bg-purple-500/30 transition-colors disabled:opacity-50"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-white/5 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Borrow APY</span>
                <span className="text-orange-400 font-semibold">{selectedAsset === 'ANKR' ? '5.8%' : '4.5%'}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Collateral Required</span>
                <span className="font-semibold">1:1 (100%)</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Your Borrow Limit</span>
                <span className="font-semibold">{formatNumber(userData?.borrowLimit)} tokens</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={isButtonDisabled()}
              className={`w-full py-4 rounded-xl font-semibold text-white transition-all ${
                isRepay
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:shadow-lg hover:shadow-emerald-500/25'
                  : 'bg-gradient-to-r from-orange-500 to-red-500 hover:shadow-lg hover:shadow-orange-500/25'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {!isCorrectNetwork ? 'Switch to Neura Testnet' : `${isRepay ? 'Repay' : 'Borrow'} ${selectedAsset}`}
            </button>
          </div>
        </div>
      </div>

      {/* Your Borrows */}
      <div className="space-y-6">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-500/5 flex items-center justify-center">
              <ArrowUpFromLine className="w-5 h-5 text-orange-400" />
            </div>
            <div>
              <h3 className="font-semibold">Your Borrows</h3>
              <p className="text-sm text-gray-400">Outstanding debt</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* ANKR Debt */}
            <div className="p-4 rounded-xl bg-white/5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                    <Coins className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-semibold">ANKR</span>
                </div>
                <span className="text-orange-400 text-sm">5.8% APY</span>
              </div>
              <p className="text-2xl font-bold font-mono">{formatNumber(userData?.debtANKR)}</p>
              <p className="text-sm text-gray-400">${formatNumber((parseFloat(userData?.debtANKR || '0') * 0.05).toString(), 2)}</p>
            </div>

            {/* tETH Debt */}
            <div className="p-4 rounded-xl bg-white/5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <Gem className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-semibold">tETH</span>
                </div>
                <span className="text-orange-400 text-sm">4.5% APY</span>
              </div>
              <p className="text-2xl font-bold font-mono">{formatNumber(userData?.debtTETH)}</p>
              <p className="text-sm text-gray-400">${formatNumber((parseFloat(userData?.debtTETH || '0') * 0.05).toString(), 2)}</p>
            </div>
          </div>
        </div>

        {/* Health Ratio */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-5 h-5 text-purple-400" />
            <span className="font-semibold">Health Ratio</span>
          </div>
          <div className="text-3xl font-bold mb-3">
            {userData?.healthRatio === Infinity ? (
              <span className="text-emerald-400">∞</span>
            ) : userData?.healthRatio === 0 ? (
              <span className="text-gray-400">N/A</span>
            ) : (
              <span className={userData?.healthRatio && userData.healthRatio >= 1.5 ? 'text-emerald-400' : userData?.healthRatio && userData.healthRatio >= 1 ? 'text-amber-400' : 'text-red-400'}>
                {userData?.healthRatio?.toFixed(2)}x
              </span>
            )}
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                userData?.healthRatio === Infinity || (userData?.healthRatio && userData.healthRatio >= 1.5)
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                  : userData?.healthRatio && userData.healthRatio >= 1
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                  : 'bg-gradient-to-r from-red-500 to-pink-500'
              }`}
              style={{ width: `${Math.min((userData?.healthRatio || 0) * 50, 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2">
            {userData?.healthRatio === Infinity
              ? 'No debt - fully collateralized'
              : userData?.healthRatio && userData.healthRatio >= 1
              ? 'Position is healthy'
              : 'Position at risk'}
          </p>
        </div>
      </div>
    </div>
  );
};
