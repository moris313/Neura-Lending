import React from 'react';
import { Briefcase, TrendingUp, TrendingDown, Shield, Coins, Gem, Wallet, ArrowRight, RefreshCw, AlertTriangle } from 'lucide-react';
import { useStore } from '../store/useStore';

export const Portfolio: React.FC = () => {
  const { address, userData, connectWallet, setActiveTab, isCorrectNetwork, setShowNetworkModal, refreshAllData } = useStore();

  const formatNumber = (value: string | undefined, decimals = 4) => {
    if (!value) return '0.0000';
    const num = parseFloat(value);
    return num.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  };

  if (!address) {
    return (
      <div className="glass-card rounded-2xl p-12 text-center animate-slide-up">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-6">
          <Wallet className="w-10 h-10 text-blue-400" />
        </div>
        <h3 className="text-2xl font-bold mb-3">Connect Your Wallet</h3>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          Connect your wallet to view your portfolio and track your positions on Neura Lending
        </p>
        <button onClick={connectWallet} className="btn-primary px-8 py-3 rounded-xl text-white font-semibold">
          Connect Wallet
        </button>
      </div>
    );
  }

  const netWorth = (parseFloat(userData?.totalCollateral || '0') - parseFloat(userData?.totalDebt || '0')) * 0.05;
  const totalSupplyValue = parseFloat(userData?.totalCollateral || '0') * 0.05;
  const totalDebtValue = parseFloat(userData?.totalDebt || '0') * 0.05;

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Network Warning Banner */}
      {!isCorrectNetwork && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-amber-400">Wrong Network Detected</p>
            <p className="text-sm text-amber-400/80">Please switch to Neura Testnet to view accurate portfolio data.</p>
          </div>
          <button
            onClick={() => setShowNetworkModal(true)}
            className="px-4 py-2 rounded-lg bg-amber-500/20 text-amber-400 font-semibold hover:bg-amber-500/30 transition-colors"
          >
            Switch Network
          </button>
        </div>
      )}

      {/* Refresh Button */}
      {isCorrectNetwork && (
        <div className="flex justify-end">
          <button
            onClick={refreshAllData}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Data
          </button>
        </div>
      )}

      {/* Portfolio Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card stat-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-500/5 flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-purple-400" />
            </div>
          </div>
          <p className="text-sm text-gray-400 mb-1">Net Worth</p>
          <p className="text-3xl font-bold gradient-text">${formatNumber(netWorth.toString(), 2)}</p>
        </div>

        <div className="glass-card stat-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
          <p className="text-sm text-gray-400 mb-1">Total Supplied</p>
          <p className="text-3xl font-bold text-emerald-400">${formatNumber(totalSupplyValue.toString(), 2)}</p>
        </div>

        <div className="glass-card stat-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-500/5 flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-orange-400" />
            </div>
          </div>
          <p className="text-sm text-gray-400 mb-1">Total Borrowed</p>
          <p className="text-3xl font-bold text-orange-400">${formatNumber(totalDebtValue.toString(), 2)}</p>
        </div>

        <div className="glass-card stat-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/5 flex items-center justify-center">
              <Shield className="w-6 h-6 text-blue-400" />
            </div>
          </div>
          <p className="text-sm text-gray-400 mb-1">Health Ratio</p>
          <p className="text-3xl font-bold">
            {userData?.healthRatio === Infinity ? (
              <span className="text-emerald-400">∞</span>
            ) : userData?.healthRatio === 0 ? (
              <span className="text-gray-400">N/A</span>
            ) : (
              <span className={userData?.healthRatio && userData.healthRatio >= 1.5 ? 'text-emerald-400' : userData?.healthRatio && userData.healthRatio >= 1 ? 'text-amber-400' : 'text-red-400'}>
                {userData?.healthRatio?.toFixed(2)}x
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Positions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Supplied Assets */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold">Supplied Assets</h3>
              <p className="text-sm text-gray-400">Earning yield on your deposits</p>
            </div>
            <button
              onClick={() => setActiveTab('supply')}
              className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              Manage <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            {/* ANKR */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/[0.07] transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Coins className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-semibold">ANKR</p>
                  <p className="text-sm text-emerald-400">+3.2% APY</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold font-mono">{formatNumber(userData?.suppliedANKR)}</p>
                <p className="text-sm text-gray-400">${formatNumber((parseFloat(userData?.suppliedANKR || '0') * 0.05).toString(), 2)}</p>
              </div>
            </div>

            {/* tETH */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/[0.07] transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Gem className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-semibold">tETH</p>
                  <p className="text-sm text-emerald-400">+2.8% APY</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold font-mono">{formatNumber(userData?.suppliedTETH)}</p>
                <p className="text-sm text-gray-400">${formatNumber((parseFloat(userData?.suppliedTETH || '0') * 0.05).toString(), 2)}</p>
              </div>
            </div>

            {parseFloat(userData?.totalCollateral || '0') === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-400 mb-4">No assets supplied yet</p>
                <button
                  onClick={() => setActiveTab('supply')}
                  className="btn-primary px-6 py-2 rounded-xl text-white font-semibold text-sm"
                >
                  Supply Assets
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Borrowed Assets */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold">Borrowed Assets</h3>
              <p className="text-sm text-gray-400">Outstanding debt positions</p>
            </div>
            <button
              onClick={() => setActiveTab('borrow')}
              className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              Manage <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            {/* ANKR */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/[0.07] transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Coins className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-semibold">ANKR</p>
                  <p className="text-sm text-orange-400">5.8% APY</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold font-mono">{formatNumber(userData?.debtANKR)}</p>
                <p className="text-sm text-gray-400">${formatNumber((parseFloat(userData?.debtANKR || '0') * 0.05).toString(), 2)}</p>
              </div>
            </div>

            {/* tETH */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/[0.07] transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Gem className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-semibold">tETH</p>
                  <p className="text-sm text-orange-400">4.5% APY</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold font-mono">{formatNumber(userData?.debtTETH)}</p>
                <p className="text-sm text-gray-400">${formatNumber((parseFloat(userData?.debtTETH || '0') * 0.05).toString(), 2)}</p>
              </div>
            </div>

            {parseFloat(userData?.totalDebt || '0') === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-400 mb-4">No outstanding debt</p>
                <button
                  onClick={() => setActiveTab('borrow')}
                  className="bg-gradient-to-r from-orange-500 to-red-500 px-6 py-2 rounded-xl text-white font-semibold text-sm hover:shadow-lg hover:shadow-orange-500/25 transition-all"
                >
                  Borrow Assets
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Wallet Balances */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-lg font-bold mb-6">Wallet Balances</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <Coins className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold">ANKR</p>
                <p className="text-sm text-gray-400">Native Token</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold font-mono">{formatNumber(userData?.ankrBalance)}</p>
              <p className="text-sm text-gray-400">${formatNumber((parseFloat(userData?.ankrBalance || '0') * 0.05).toString(), 2)}</p>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Gem className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold">tETH</p>
                <p className="text-sm text-gray-400">Test Ether</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold font-mono">{formatNumber(userData?.tethBalance)}</p>
              <p className="text-sm text-gray-400">${formatNumber((parseFloat(userData?.tethBalance || '0') * 0.05).toString(), 2)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
