import { create } from 'zustand';
import { BrowserProvider, Contract, formatEther, parseEther, JsonRpcProvider } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI, NEURA_TESTNET } from '../config/contract';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'loading';
  title: string;
  message: string;
  txHash?: string;
}

interface UserData {
  suppliedANKR: string;
  suppliedTETH: string;
  debtANKR: string;
  debtTETH: string;
  tethBalance: string;
  ankrBalance: string;
  totalCollateral: string;
  totalDebt: string;
  healthRatio: number;
  borrowLimit: string;
}

interface PoolData {
  totalSuppliedANKR: string;
  totalSuppliedTETH: string;
  totalBorrowedANKR: string;
  totalBorrowedTETH: string;
  liquidityANKR: string;
  liquidityTETH: string;
  utilizationANKR: number;
  utilizationTETH: number;
}

interface AppState {
  // Wallet
  address: string | null;
  isConnecting: boolean;
  chainId: number | null;
  provider: BrowserProvider | null;
  contract: Contract | null;
  isCorrectNetwork: boolean;
  balanceError: string | null;
  isLoadingBalance: boolean;
  
  // Data
  userData: UserData | null;
  poolData: PoolData | null;
  faucetCooldown: number;
  isLoading: boolean;
  
  // UI
  activeTab: 'markets' | 'supply' | 'borrow' | 'portfolio' | 'faucet';
  toasts: Toast[];
  showNetworkModal: boolean;
  
  // Actions
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  switchToNeura: () => Promise<void>;
  fetchUserData: () => Promise<void>;
  fetchPoolData: () => Promise<void>;
  fetchFaucetCooldown: () => Promise<void>;
  fetchNativeBalance: () => Promise<void>;
  refreshAllData: () => Promise<void>;
  
  // Transactions
  supplyANKR: (amount: string) => Promise<void>;
  supplyTETH: (amount: string) => Promise<void>;
  borrowANKR: (amount: string) => Promise<void>;
  borrowTETH: (amount: string) => Promise<void>;
  repayANKR: (amount: string) => Promise<void>;
  repayTETH: (amount: string) => Promise<void>;
  withdrawANKR: (amount: string) => Promise<void>;
  withdrawTETH: (amount: string) => Promise<void>;
  mintTETH: (amount: string) => Promise<void>;
  
  // UI Actions
  setActiveTab: (tab: AppState['activeTab']) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  setShowNetworkModal: (show: boolean) => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  address: null,
  isConnecting: false,
  chainId: null,
  provider: null,
  contract: null,
  isCorrectNetwork: false,
  balanceError: null,
  isLoadingBalance: false,
  userData: null,
  poolData: null,
  faucetCooldown: 0,
  isLoading: false,
  activeTab: 'markets',
  toasts: [],
  showNetworkModal: false,

  connectWallet: async () => {
    if (typeof window.ethereum === 'undefined') {
      get().addToast({
        type: 'error',
        title: 'Wallet Not Found',
        message: 'Please install MetaMask or another Web3 wallet',
      });
      return;
    }

    set({ isConnecting: true });

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const network = await provider.getNetwork();
      const currentChainId = Number(network.chainId);
      const isCorrect = currentChainId === NEURA_TESTNET.chainId;
      
      const signer = await provider.getSigner();
      const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      set({
        address: accounts[0],
        chainId: currentChainId,
        provider,
        contract,
        isConnecting: false,
        isCorrectNetwork: isCorrect,
        showNetworkModal: !isCorrect,
      });

      // Check if on correct network
      if (!isCorrect) {
        get().addToast({
          type: 'info',
          title: 'Wrong Network',
          message: 'Please switch to Neura Testnet to use this dApp',
        });
      } else {
        // Fetch data only if on correct network
        await get().fetchNativeBalance();
        await get().fetchUserData();
        await get().fetchPoolData();
        await get().fetchFaucetCooldown();

        get().addToast({
          type: 'success',
          title: 'Wallet Connected',
          message: `Connected to ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`,
        });
      }

      // Listen for account changes
      window.ethereum.on('accountsChanged', async (accounts: string[]) => {
        if (accounts.length === 0) {
          get().disconnectWallet();
        } else {
          set({ address: accounts[0] });
          if (get().isCorrectNetwork) {
            await get().fetchNativeBalance();
            await get().fetchUserData();
          }
        }
      });

      // Listen for chain changes
      window.ethereum.on('chainChanged', async (chainIdHex: string) => {
        const newChainId = parseInt(chainIdHex, 16);
        const isCorrect = newChainId === NEURA_TESTNET.chainId;
        
        set({ 
          chainId: newChainId, 
          isCorrectNetwork: isCorrect,
          showNetworkModal: !isCorrect,
        });

        if (isCorrect) {
          // Reinitialize provider and contract
          const provider = new BrowserProvider(window.ethereum!);
          const signer = await provider.getSigner();
          const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
          
          set({ provider, contract });
          
          await get().fetchNativeBalance();
          await get().fetchUserData();
          await get().fetchPoolData();
          
          get().addToast({
            type: 'success',
            title: 'Network Switched',
            message: 'Connected to Neura Testnet',
          });
        } else {
          get().addToast({
            type: 'error',
            title: 'Wrong Network',
            message: 'Please switch to Neura Testnet',
          });
        }
      });

    } catch (error: unknown) {
      console.error('Connection error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to connect wallet';
      get().addToast({
        type: 'error',
        title: 'Connection Failed',
        message: errorMessage,
      });
      set({ isConnecting: false });
    }
  },

  disconnectWallet: () => {
    set({
      address: null,
      chainId: null,
      provider: null,
      contract: null,
      userData: null,
      isCorrectNetwork: false,
      balanceError: null,
    });
    get().addToast({
      type: 'info',
      title: 'Wallet Disconnected',
      message: 'Your wallet has been disconnected',
    });
  },

  switchToNeura: async () => {
    if (!window.ethereum) return;

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: NEURA_TESTNET.chainIdHex }],
      });
      set({ showNetworkModal: false });
    } catch (switchError: unknown) {
      const error = switchError as { code?: number };
      // Chain not added, add it
      if (error.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: NEURA_TESTNET.chainIdHex,
              chainName: NEURA_TESTNET.chainName,
              nativeCurrency: NEURA_TESTNET.nativeCurrency,
              rpcUrls: NEURA_TESTNET.rpcUrls,
              blockExplorerUrls: NEURA_TESTNET.blockExplorerUrls,
            }],
          });
          set({ showNetworkModal: false });
        } catch (addError) {
          console.error('Failed to add network:', addError);
          get().addToast({
            type: 'error',
            title: 'Network Error',
            message: 'Failed to add Neura Testnet to wallet',
          });
        }
      } else {
        get().addToast({
          type: 'error',
          title: 'Network Error',
          message: 'Failed to switch network',
        });
      }
    }
  },

  fetchNativeBalance: async () => {
    const { address, isCorrectNetwork } = get();
    if (!address || !isCorrectNetwork) return;

    set({ isLoadingBalance: true, balanceError: null });

    try {
      // Use a dedicated JSON-RPC provider for balance reads to ensure we're hitting the right network
      const rpcProvider = new JsonRpcProvider(NEURA_TESTNET.rpcUrls[0], {
        chainId: NEURA_TESTNET.chainId,
        name: NEURA_TESTNET.chainName,
      });

      const balance = await rpcProvider.getBalance(address);
      const formattedBalance = formatEther(balance);

      console.log('Native ANKR Balance:', formattedBalance, 'for address:', address);

      set((state) => ({
        userData: state.userData 
          ? { ...state.userData, ankrBalance: formattedBalance }
          : {
              suppliedANKR: '0',
              suppliedTETH: '0',
              debtANKR: '0',
              debtTETH: '0',
              tethBalance: '0',
              ankrBalance: formattedBalance,
              totalCollateral: '0',
              totalDebt: '0',
              healthRatio: 0,
              borrowLimit: '0',
            },
        isLoadingBalance: false,
        balanceError: null,
      }));
    } catch (error) {
      console.error('Failed to fetch native balance:', error);
      set({ 
        isLoadingBalance: false, 
        balanceError: 'Unable to read balance. Try refreshing or check RPC connection.',
      });
      
      // Try fallback with wallet provider
      try {
        const { provider } = get();
        if (provider && address) {
          const balance = await provider.getBalance(address);
          const formattedBalance = formatEther(balance);
          
          console.log('Fallback Native ANKR Balance:', formattedBalance);
          
          set((state) => ({
            userData: state.userData 
              ? { ...state.userData, ankrBalance: formattedBalance }
              : {
                  suppliedANKR: '0',
                  suppliedTETH: '0',
                  debtANKR: '0',
                  debtTETH: '0',
                  tethBalance: '0',
                  ankrBalance: formattedBalance,
                  totalCollateral: '0',
                  totalDebt: '0',
                  healthRatio: 0,
                  borrowLimit: '0',
                },
            balanceError: null,
          }));
        }
      } catch (fallbackError) {
        console.error('Fallback balance fetch also failed:', fallbackError);
      }
    }
  },

  fetchUserData: async () => {
    const { contract, address, isCorrectNetwork } = get();
    if (!contract || !address || !isCorrectNetwork) return;

    try {
      // First ensure we have the native balance
      await get().fetchNativeBalance();

      const [
        suppliedANKR,
        suppliedTETH,
        debtANKR,
        debtTETH,
        tethBalance,
      ] = await Promise.all([
        contract.getUserSupplyANKR(address).catch(() => BigInt(0)),
        contract.getUserSupplyTETH(address).catch(() => BigInt(0)),
        contract.getUserDebtANKR(address).catch(() => BigInt(0)),
        contract.getUserDebtTETH(address).catch(() => BigInt(0)),
        contract.tETH_balanceOf(address).catch(() => BigInt(0)),
      ]);

      const totalCollateral = BigInt(suppliedANKR) + BigInt(suppliedTETH);
      const totalDebt = BigInt(debtANKR) + BigInt(debtTETH);
      const healthRatio = totalDebt > 0n 
        ? Number(totalCollateral * 100n / totalDebt) / 100 
        : totalCollateral > 0n ? Infinity : 0;
      const borrowLimit = totalCollateral - totalDebt;

      set((state) => ({
        userData: {
          ...state.userData,
          suppliedANKR: formatEther(suppliedANKR),
          suppliedTETH: formatEther(suppliedTETH),
          debtANKR: formatEther(debtANKR),
          debtTETH: formatEther(debtTETH),
          tethBalance: formatEther(tethBalance),
          ankrBalance: state.userData?.ankrBalance || '0',
          totalCollateral: formatEther(totalCollateral),
          totalDebt: formatEther(totalDebt),
          healthRatio,
          borrowLimit: formatEther(borrowLimit > 0n ? borrowLimit : 0n),
        },
      }));
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    }
  },

  fetchPoolData: async () => {
    const { contract, isCorrectNetwork } = get();
    if (!contract || !isCorrectNetwork) return;

    try {
      const [supplied, borrowed, liquidity] = await Promise.all([
        contract.getPoolTotalSupplied().catch(() => ({ ankr: BigInt(0), teth: BigInt(0) })),
        contract.getPoolTotalBorrowed().catch(() => ({ ankr: BigInt(0), teth: BigInt(0) })),
        contract.getPoolLiquidity().catch(() => ({ ankr: BigInt(0), teth: BigInt(0) })),
      ]);

      const totalSuppliedANKR = BigInt(supplied.ankr || 0);
      const totalSuppliedTETH = BigInt(supplied.teth || 0);
      const totalBorrowedANKR = BigInt(borrowed.ankr || 0);
      const totalBorrowedTETH = BigInt(borrowed.teth || 0);

      const utilizationANKR = totalSuppliedANKR > 0n 
        ? Number(totalBorrowedANKR * 10000n / totalSuppliedANKR) / 100 
        : 0;
      const utilizationTETH = totalSuppliedTETH > 0n 
        ? Number(totalBorrowedTETH * 10000n / totalSuppliedTETH) / 100 
        : 0;

      set({
        poolData: {
          totalSuppliedANKR: formatEther(totalSuppliedANKR),
          totalSuppliedTETH: formatEther(totalSuppliedTETH),
          totalBorrowedANKR: formatEther(totalBorrowedANKR),
          totalBorrowedTETH: formatEther(totalBorrowedTETH),
          liquidityANKR: formatEther(liquidity.ankr || 0),
          liquidityTETH: formatEther(liquidity.teth || 0),
          utilizationANKR,
          utilizationTETH,
        },
      });
    } catch (error) {
      console.error('Failed to fetch pool data:', error);
    }
  },

  fetchFaucetCooldown: async () => {
    const { contract, address, isCorrectNetwork } = get();
    if (!contract || !address || !isCorrectNetwork) return;

    try {
      const cooldown = await contract.getFaucetCooldown(address);
      set({ faucetCooldown: Number(cooldown) });
    } catch (error) {
      console.error('Failed to fetch faucet cooldown:', error);
    }
  },

  refreshAllData: async () => {
    const { isCorrectNetwork, address } = get();
    if (!isCorrectNetwork || !address) return;

    get().addToast({
      type: 'info',
      title: 'Refreshing',
      message: 'Fetching latest data...',
    });

    await Promise.all([
      get().fetchNativeBalance(),
      get().fetchUserData(),
      get().fetchPoolData(),
      get().fetchFaucetCooldown(),
    ]);

    get().addToast({
      type: 'success',
      title: 'Refreshed',
      message: 'All data updated',
    });
  },

  // Transaction helpers
  supplyANKR: async (amount: string) => {
    const { contract, isCorrectNetwork } = get();
    if (!contract || !isCorrectNetwork) {
      get().addToast({
        type: 'error',
        title: 'Wrong Network',
        message: 'Please switch to Neura Testnet first',
      });
      return;
    }

    get().addToast({ type: 'loading', title: 'Supplying ANKR', message: 'Please confirm the transaction in your wallet' });

    try {
      // CRITICAL: supplyANKR() is payable - must send value, not args
      const tx = await contract.supplyANKR({ value: parseEther(amount) });
      
      get().addToast({ type: 'loading', title: 'Transaction Pending', message: 'Waiting for confirmation...', txHash: tx.hash });
      
      await tx.wait();
      
      get().addToast({ type: 'success', title: 'Supply Successful', message: `Supplied ${amount} ANKR`, txHash: tx.hash });
      
      // Refresh balances after successful tx
      await get().fetchNativeBalance();
      await get().fetchUserData();
      await get().fetchPoolData();
    } catch (error: unknown) {
      console.error('Supply ANKR error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Transaction failed';
      get().addToast({ type: 'error', title: 'Supply Failed', message: errorMessage });
    }
  },

  supplyTETH: async (amount: string) => {
    const { contract, isCorrectNetwork } = get();
    if (!contract || !isCorrectNetwork) {
      get().addToast({
        type: 'error',
        title: 'Wrong Network',
        message: 'Please switch to Neura Testnet first',
      });
      return;
    }

    get().addToast({ type: 'loading', title: 'Supplying tETH', message: 'Please confirm the transaction' });

    try {
      const tx = await contract.supplyTETH(parseEther(amount));
      get().addToast({ type: 'loading', title: 'Transaction Pending', message: 'Waiting for confirmation...', txHash: tx.hash });
      
      await tx.wait();
      
      get().addToast({ type: 'success', title: 'Supply Successful', message: `Supplied ${amount} tETH`, txHash: tx.hash });
      await get().fetchUserData();
      await get().fetchPoolData();
    } catch (error: unknown) {
      console.error('Supply tETH error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Transaction failed';
      get().addToast({ type: 'error', title: 'Supply Failed', message: errorMessage });
    }
  },

  borrowANKR: async (amount: string) => {
    const { contract, isCorrectNetwork } = get();
    if (!contract || !isCorrectNetwork) {
      get().addToast({
        type: 'error',
        title: 'Wrong Network',
        message: 'Please switch to Neura Testnet first',
      });
      return;
    }

    get().addToast({ type: 'loading', title: 'Borrowing ANKR', message: 'Please confirm the transaction' });

    try {
      const tx = await contract.borrowANKR(parseEther(amount));
      get().addToast({ type: 'loading', title: 'Transaction Pending', message: 'Waiting for confirmation...', txHash: tx.hash });
      
      await tx.wait();
      
      get().addToast({ type: 'success', title: 'Borrow Successful', message: `Borrowed ${amount} ANKR`, txHash: tx.hash });
      await get().fetchNativeBalance();
      await get().fetchUserData();
      await get().fetchPoolData();
    } catch (error: unknown) {
      console.error('Borrow ANKR error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Transaction failed';
      get().addToast({ type: 'error', title: 'Borrow Failed', message: errorMessage });
    }
  },

  borrowTETH: async (amount: string) => {
    const { contract, isCorrectNetwork } = get();
    if (!contract || !isCorrectNetwork) {
      get().addToast({
        type: 'error',
        title: 'Wrong Network',
        message: 'Please switch to Neura Testnet first',
      });
      return;
    }

    get().addToast({ type: 'loading', title: 'Borrowing tETH', message: 'Please confirm the transaction' });

    try {
      const tx = await contract.borrowTETH(parseEther(amount));
      get().addToast({ type: 'loading', title: 'Transaction Pending', message: 'Waiting for confirmation...', txHash: tx.hash });
      
      await tx.wait();
      
      get().addToast({ type: 'success', title: 'Borrow Successful', message: `Borrowed ${amount} tETH`, txHash: tx.hash });
      await get().fetchUserData();
      await get().fetchPoolData();
    } catch (error: unknown) {
      console.error('Borrow tETH error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Transaction failed';
      get().addToast({ type: 'error', title: 'Borrow Failed', message: errorMessage });
    }
  },

  repayANKR: async (amount: string) => {
    const { contract, isCorrectNetwork } = get();
    if (!contract || !isCorrectNetwork) {
      get().addToast({
        type: 'error',
        title: 'Wrong Network',
        message: 'Please switch to Neura Testnet first',
      });
      return;
    }

    get().addToast({ type: 'loading', title: 'Repaying ANKR', message: 'Please confirm the transaction' });

    try {
      // repayANKR() is also payable
      const tx = await contract.repayANKR({ value: parseEther(amount) });
      get().addToast({ type: 'loading', title: 'Transaction Pending', message: 'Waiting for confirmation...', txHash: tx.hash });
      
      await tx.wait();
      
      get().addToast({ type: 'success', title: 'Repay Successful', message: `Repaid ${amount} ANKR`, txHash: tx.hash });
      await get().fetchNativeBalance();
      await get().fetchUserData();
      await get().fetchPoolData();
    } catch (error: unknown) {
      console.error('Repay ANKR error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Transaction failed';
      get().addToast({ type: 'error', title: 'Repay Failed', message: errorMessage });
    }
  },

  repayTETH: async (amount: string) => {
    const { contract, isCorrectNetwork } = get();
    if (!contract || !isCorrectNetwork) {
      get().addToast({
        type: 'error',
        title: 'Wrong Network',
        message: 'Please switch to Neura Testnet first',
      });
      return;
    }

    get().addToast({ type: 'loading', title: 'Repaying tETH', message: 'Please confirm the transaction' });

    try {
      const tx = await contract.repayTETH(parseEther(amount));
      get().addToast({ type: 'loading', title: 'Transaction Pending', message: 'Waiting for confirmation...', txHash: tx.hash });
      
      await tx.wait();
      
      get().addToast({ type: 'success', title: 'Repay Successful', message: `Repaid ${amount} tETH`, txHash: tx.hash });
      await get().fetchUserData();
      await get().fetchPoolData();
    } catch (error: unknown) {
      console.error('Repay tETH error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Transaction failed';
      get().addToast({ type: 'error', title: 'Repay Failed', message: errorMessage });
    }
  },

  withdrawANKR: async (amount: string) => {
    const { contract, isCorrectNetwork } = get();
    if (!contract || !isCorrectNetwork) {
      get().addToast({
        type: 'error',
        title: 'Wrong Network',
        message: 'Please switch to Neura Testnet first',
      });
      return;
    }

    get().addToast({ type: 'loading', title: 'Withdrawing ANKR', message: 'Please confirm the transaction' });

    try {
      const tx = await contract.withdrawANKR(parseEther(amount));
      get().addToast({ type: 'loading', title: 'Transaction Pending', message: 'Waiting for confirmation...', txHash: tx.hash });
      
      await tx.wait();
      
      get().addToast({ type: 'success', title: 'Withdraw Successful', message: `Withdrew ${amount} ANKR`, txHash: tx.hash });
      await get().fetchNativeBalance();
      await get().fetchUserData();
      await get().fetchPoolData();
    } catch (error: unknown) {
      console.error('Withdraw ANKR error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Transaction failed';
      get().addToast({ type: 'error', title: 'Withdraw Failed', message: errorMessage });
    }
  },

  withdrawTETH: async (amount: string) => {
    const { contract, isCorrectNetwork } = get();
    if (!contract || !isCorrectNetwork) {
      get().addToast({
        type: 'error',
        title: 'Wrong Network',
        message: 'Please switch to Neura Testnet first',
      });
      return;
    }

    get().addToast({ type: 'loading', title: 'Withdrawing tETH', message: 'Please confirm the transaction' });

    try {
      const tx = await contract.withdrawTETH(parseEther(amount));
      get().addToast({ type: 'loading', title: 'Transaction Pending', message: 'Waiting for confirmation...', txHash: tx.hash });
      
      await tx.wait();
      
      get().addToast({ type: 'success', title: 'Withdraw Successful', message: `Withdrew ${amount} tETH`, txHash: tx.hash });
      await get().fetchUserData();
      await get().fetchPoolData();
    } catch (error: unknown) {
      console.error('Withdraw tETH error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Transaction failed';
      get().addToast({ type: 'error', title: 'Withdraw Failed', message: errorMessage });
    }
  },

  mintTETH: async (amount: string) => {
    const { contract, isCorrectNetwork } = get();
    if (!contract || !isCorrectNetwork) {
      get().addToast({
        type: 'error',
        title: 'Wrong Network',
        message: 'Please switch to Neura Testnet first',
      });
      return;
    }

    get().addToast({ type: 'loading', title: 'Minting tETH', message: 'Please confirm the transaction' });

    try {
      const tx = await contract.faucetMintTETH(parseEther(amount));
      get().addToast({ type: 'loading', title: 'Transaction Pending', message: 'Waiting for confirmation...', txHash: tx.hash });
      
      await tx.wait();
      
      get().addToast({ type: 'success', title: 'Mint Successful', message: `Minted ${amount} tETH`, txHash: tx.hash });
      await get().fetchUserData();
      await get().fetchFaucetCooldown();
    } catch (error: unknown) {
      console.error('Mint tETH error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Transaction failed';
      get().addToast({ type: 'error', title: 'Mint Failed', message: errorMessage });
    }
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  setShowNetworkModal: (show) => set({ showNetworkModal: show }),

  addToast: (toast) => {
    const id = Date.now().toString();
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }));
    
    // Auto remove after 5 seconds (except loading)
    if (toast.type !== 'loading') {
      setTimeout(() => {
        get().removeToast(id);
      }, 5000);
    }
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));

// Type declaration for window.ethereum
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, callback: (...args: unknown[]) => void) => void;
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void;
    };
  }
}
