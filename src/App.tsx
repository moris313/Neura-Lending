import React, { useEffect } from 'react';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { Markets } from './components/Markets';
import { Supply } from './components/Supply';
import { Borrow } from './components/Borrow';
import { Portfolio } from './components/Portfolio';
import { Faucet } from './components/Faucet';
import { ToastContainer } from './components/Toast';
import { NetworkModal } from './components/NetworkModal';
import { useStore } from './store/useStore';

function App() {
  const { activeTab, address, isCorrectNetwork, fetchUserData, fetchPoolData, fetchNativeBalance } = useStore();

  // Refresh data periodically when connected and on correct network
  useEffect(() => {
    if (address && isCorrectNetwork) {
      const interval = setInterval(() => {
        fetchNativeBalance();
        fetchUserData();
        fetchPoolData();
      }, 30000); // Every 30 seconds

      return () => clearInterval(interval);
    }
  }, [address, isCorrectNetwork, fetchUserData, fetchPoolData, fetchNativeBalance]);

  const renderContent = () => {
    switch (activeTab) {
      case 'markets':
        return <Markets />;
      case 'supply':
        return <Supply />;
      case 'borrow':
        return <Borrow />;
      case 'portfolio':
        return <Portfolio />;
      case 'faucet':
        return <Faucet />;
      default:
        return <Markets />;
    }
  };

  return (
    <div className="min-h-screen bg-grid relative">
      {/* Background Effects */}
      <div className="bg-glow" />
      
      {/* Floating Particles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${8 + Math.random() * 4}s`,
            }}
          />
        ))}
      </div>

      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="relative z-10 pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Navigation />
        {renderContent()}
      </main>

      {/* Toast Notifications */}
      <ToastContainer />

      {/* Network Switch Modal */}
      <NetworkModal />
    </div>
  );
}

export default App;
