import React from 'react';
import { TrendingUp, TrendingDown, Activity, Coins, Gem } from 'lucide-react';
import { useStore } from '../store/useStore';

export const Markets: React.FC = () => {
  const { poolData, address } = useStore();

  const formatNumber = (value: string | undefined, decimals = 4) => {
    if (!value) return '0.0000';
    const num = parseFloat(value);
    return num.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  };

  const markets = [
    {
      symbol: 'ANKR',
      name: 'Native ANKR',
      icon: Coins,
      color: 'from-blue-500 to-cyan-500',
      supplied: poolData?.totalSuppliedANKR || '0',
      borrowed: poolData?.totalBorrowedANKR || '0',
      liquidity: poolData?.liquidityANKR || '0',
      utilization: poolData?.utilizationANKR || 0,
      supplyAPY: 3.2,
      borrowAPY: 5.8,
    },
    {
      symbol: 'tETH',
      name: 'Test Ether',
      icon: Gem,
      color: 'from-purple-500 to-pink-500',
      supplied: poolData?.totalSuppliedTETH || '0',
      borrowed: poolData?.totalBorrowedTETH || '0',
      liquidity: poolData?.liquidityTETH || '0',
      utilization: poolData?.utilizationTETH || 0,
      supplyAPY: 2.8,
      borrowAPY: 4.5,
    },
  ];

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card stat-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Supplied</p>
              <p className="text-2xl font-bold">
                ${formatNumber(
                  ((parseFloat(poolData?.totalSuppliedANKR || '0') + parseFloat(poolData?.totalSuppliedTETH || '0')) * 0.05).toString(),
                  2
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-emerald-400">+12.5%</span>
            <span className="text-gray-500">vs last week</span>
          </div>
        </div>

        <div className="glass-card stat-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-500/5 flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Borrowed</p>
              <p className="text-2xl font-bold">
                ${formatNumber(
                  ((parseFloat(poolData?.totalBorrowedANKR || '0') + parseFloat(poolData?.totalBorrowedTETH || '0')) * 0.05).toString(),
                  2
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-orange-400">+8.3%</span>
            <span className="text-gray-500">vs last week</span>
          </div>
        </div>

        <div className="glass-card stat-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-500/5 flex items-center justify-center">
              <Activity className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Avg Utilization</p>
              <p className="text-2xl font-bold">
                {(((poolData?.utilizationANKR || 0) + (poolData?.utilizationTETH || 0)) / 2).toFixed(1)}%
              </p>
            </div>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
              style={{ width: `${((poolData?.utilizationANKR || 0) + (poolData?.utilizationTETH || 0)) / 2}%` }}
            />
          </div>
        </div>
      </div>

      {/* Markets Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <h2 className="text-xl font-bold">Available Markets</h2>
          <p className="text-sm text-gray-400 mt-1">Supply and borrow assets on Neura Testnet</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left p-4 text-sm font-medium text-gray-400">Asset</th>
                <th className="text-right p-4 text-sm font-medium text-gray-400">Total Supplied</th>
                <th className="text-right p-4 text-sm font-medium text-gray-400">Supply APY</th>
                <th className="text-right p-4 text-sm font-medium text-gray-400">Total Borrowed</th>
                <th className="text-right p-4 text-sm font-medium text-gray-400">Borrow APY</th>
                <th className="text-right p-4 text-sm font-medium text-gray-400">Utilization</th>
              </tr>
            </thead>
            <tbody>
              {markets.map((market) => {
                const Icon = market.icon;
                return (
                  <tr key={market.symbol} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${market.color} flex items-center justify-center`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold">{market.symbol}</p>
                          <p className="text-sm text-gray-400">{market.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <p className="font-mono">{formatNumber(market.supplied)}</p>
                      <p className="text-sm text-gray-400">${formatNumber((parseFloat(market.supplied) * 0.05).toString(), 2)}</p>
                    </td>
                    <td className="p-4 text-right">
                      <span className="text-emerald-400 font-semibold">{market.supplyAPY}%</span>
                    </td>
                    <td className="p-4 text-right">
                      <p className="font-mono">{formatNumber(market.borrowed)}</p>
                      <p className="text-sm text-gray-400">${formatNumber((parseFloat(market.borrowed) * 0.05).toString(), 2)}</p>
                    </td>
                    <td className="p-4 text-right">
                      <span className="text-orange-400 font-semibold">{market.borrowAPY}%</span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <div className="w-20 h-2 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className={`h-full bg-gradient-to-r ${market.color} rounded-full`}
                            style={{ width: `${market.utilization}%` }}
                          />
                        </div>
                        <span className="text-sm font-mono w-12 text-right">{market.utilization.toFixed(1)}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Connect Wallet CTA */}
      {!address && (
        <div className="glass-card rounded-2xl p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mx-auto mb-4">
            <Activity className="w-8 h-8 text-purple-400" />
          </div>
          <h3 className="text-xl font-bold mb-2">Connect Your Wallet</h3>
          <p className="text-gray-400 mb-6 max-w-md mx-auto">
            Connect your wallet to start supplying and borrowing assets on Neura Lending
          </p>
        </div>
      )}
    </div>
  );
};
