import React, { useState } from 'react';
import { ArrowDownToLine, Coins, Gem, AlertCircle, Wallet, RefreshCw, AlertTriangle, Loader2 } from 'lucide-react';
import { useStore } from '../store/useStore';

export const Supply: React.FC = () => {
  const { 
    address, 
    userData, 
    supplyANKR, 
    supplyTETH, 
    withdrawANKR, 
    withdrawTETH, 
    connectWallet,
    isCorrectNetwork,
    balanceError,
    isLoadingBalance,
    fetchNativeBalance,
    setShowNetworkModal,
  } = useStore();
  
  const [selectedAsset, setSelectedAsset] = useState<'ANKR' | 'tETH'>('ANKR');
  const [amount, setAmount] = useState('');
  const [isWithdraw, setIsWithdraw] = useState(false);

  const formatNumber = (value: string | undefined, decimals = 4) => {
    if (!value) return '0.0000';
    const num = parseFloat(value);
    return num.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  };

  const getMaxAmount = () => {
    if (!userData) return '0';
    if (isWithdraw) {
      return selectedAsset === 'ANKR' ? userData.suppliedANKR : userData.suppliedTETH;
    }
    return selectedAsset === 'ANKR' ? userData.ankrBalance : userData.tethBalance;
  };

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) return;
    if (!isCorrectNetwork) {
      setShowNetworkModal(true);
      return;
    }

    if (isWithdraw) {
      if (selectedAsset === 'ANKR') {
        await withdrawANKR(amount);
      } else {
        await withdrawTETH(amount);
      }
    } else {
      if (selectedAsset === 'ANKR') {
        await supplyANKR(amount);
      } else {
        await supplyTETH(amount);
      }
    }
    setAmount('');
  };

  const handleRefreshBalance = async () => {
    await fetchNativeBalance();
  };

  // Check if button should be disabled
  const isButtonDisabled = () => {
    if (!address) return true;
    if (!isCorrectNetwork) return false; // Allow click to show network modal
    if (!amount || parseFloat(amount) <= 0) return true;
    if (parseFloat(amount) > parseFloat(getMaxAmount())) return true;
    return false;
  };

  if (!address) {
    return (
      <div className="glass-card rounded-2xl p-12 text-center animate-slide-up">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mx-auto mb-6">
          <Wallet className="w-10 h-10 text-purple-400" />
        </div>
        <h3 className="text-2xl font-bold mb-3">Connect Your Wallet</h3>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          Connect your wallet to start supplying assets and earning yield on Neura Lending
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

      {/* Supply Form */}
      <div className="lg:col-span-2">
        <div className="glass-card rounded-2xl overflow-hidden">
          {/* Toggle */}
          <div className="flex border-b border-white/5">
            <button
              onClick={() => setIsWithdraw(false)}
              className={`flex-1 py-4 text-center font-semibold transition-colors ${
                !isWithdraw ? 'bg-purple-500/10 text-purple-400 border-b-2 border-purple-500' : 'text-gray-400 hover:text-white'
              }`}
            >
              Supply
            </button>
            <button
              onClick={() => setIsWithdraw(true)}
              className={`flex-1 py-4 text-center font-semibold transition-colors ${
                isWithdraw ? 'bg-orange-500/10 text-orange-400 border-b-2 border-orange-500' : 'text-gray-400 hover:text-white'
              }`}
            >
              Withdraw
            </button>
          </div>

          <div className="p-6 space-y-6">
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
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-400">
                    {isWithdraw ? 'Supplied' : 'Balance'}: 
                    {isLoadingBalance && selectedAsset === 'ANKR' ? (
                      <span className="ml-1 inline-flex items-center">
                        <Loader2 className="w-3 h-3 animate-spin mr-1" />
                        Loading...
                      </span>
                    ) : (
                      <span className="ml-1 font-mono">{formatNumber(getMaxAmount())} {selectedAsset}</span>
                    )}
                  </span>
                  {selectedAsset === 'ANKR' && !isWithdraw && (
                    <button
                      onClick={handleRefreshBalance}
                      disabled={isLoadingBalance}
                      className="p-1 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
                      title="Refresh balance"
                    >
                      <RefreshCw className={`w-4 h-4 text-gray-400 ${isLoadingBalance ? 'animate-spin' : ''}`} />
                    </button>
                  )}
                </div>
              </div>

              {/* Balance Error */}
              {balanceError && selectedAsset === 'ANKR' && !isWithdraw && (
                <div className="mb-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-red-400">{balanceError}</p>
                    <button
                      onClick={handleRefreshBalance}
                      className="text-xs text-red-400 underline mt-1 hover:text-red-300"
                    >
                      Try again
                    </button>
                  </div>
                </div>
              )}

              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.0"
                  className="input-field w-full px-4 py-4 rounded-xl text-xl font-mono pr-24"
                />
                <button
                  onClick={() => setAmount(getMaxAmount())}
                  className="absolute right-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-purple-500/20 text-purple-400 text-sm font-semibold hover:bg-purple-500/30 transition-colors"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-white/5 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">{isWithdraw ? 'Withdraw' : 'Supply'} APY</span>
                <span className="text-emerald-400 font-semibold">{selectedAsset === 'ANKR' ? '3.2%' : '2.8%'}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Collateral Factor</span>
                <span className="font-semibold">100%</span>
              </div>
              {isWithdraw && parseFloat(userData?.totalDebt || '0') > 0 && (
                <div className="flex items-start gap-2 pt-2 border-t border-white/5">
                  <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-400">
                    Withdrawal may be limited by your outstanding debt. Ensure sufficient collateral remains.
                  </p>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={isButtonDisabled()}
              className={`w-full py-4 rounded-xl font-semibold text-white transition-all ${
                isWithdraw
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:shadow-lg hover:shadow-orange-500/25'
                  : 'btn-primary'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {!isCorrectNetwork ? 'Switch to Neura Testnet' : `${isWithdraw ? 'Withdraw' : 'Supply'} ${selectedAsset}`}
            </button>
          </div>
        </div>
      </div>

      {/* Your Supplies */}
      <div className="space-y-6">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 flex items-center justify-center">
              <ArrowDownToLine className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-semibold">Your Supplies</h3>
              <p className="text-sm text-gray-400">Earning yield</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* ANKR Supply */}
            <div className="p-4 rounded-xl bg-white/5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                    <Coins className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-semibold">ANKR</span>
                </div>
                <span className="text-emerald-400 text-sm">+3.2% APY</span>
              </div>
              <p className="text-2xl font-bold font-mono">{formatNumber(userData?.suppliedANKR)}</p>
              <p className="text-sm text-gray-400">${formatNumber((parseFloat(userData?.suppliedANKR || '0') * 0.05).toString(), 2)}</p>
            </div>

            {/* tETH Supply */}
            <div className="p-4 rounded-xl bg-white/5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <Gem className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-semibold">tETH</span>
                </div>
                <span className="text-emerald-400 text-sm">+2.8% APY</span>
              </div>
              <p className="text-2xl font-bold font-mono">{formatNumber(userData?.suppliedTETH)}</p>
              <p className="text-sm text-gray-400">${formatNumber((parseFloat(userData?.suppliedTETH || '0') * 0.05).toString(), 2)}</p>
            </div>
          </div>
        </div>

        {/* Total Collateral */}
        <div className="glass-card rounded-2xl p-6">
          <p className="text-sm text-gray-400 mb-2">Total Collateral</p>
          <p className="text-3xl font-bold gradient-text">${formatNumber((parseFloat(userData?.totalCollateral || '0') * 0.05).toString(), 2)}</p>
          <p className="text-sm text-gray-400 mt-1">{formatNumber(userData?.totalCollateral)} tokens</p>
        </div>

        {/* Wallet Balance Card */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-400">Wallet Balance</p>
            <button
              onClick={handleRefreshBalance}
              disabled={isLoadingBalance}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50"
              title="Refresh balance"
            >
              <RefreshCw className={`w-4 h-4 text-gray-400 ${isLoadingBalance ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Coins className="w-3 h-3 text-white" />
                </div>
                <span className="text-sm">ANKR</span>
              </div>
              <span className="font-mono text-sm">
                {isLoadingBalance ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  formatNumber(userData?.ankrBalance)
                )}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Gem className="w-3 h-3 text-white" />
                </div>
                <span className="text-sm">tETH</span>
              </div>
              <span className="font-mono text-sm">{formatNumber(userData?.tethBalance)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
