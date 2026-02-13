export const NEURA_TESTNET = {
  chainId: 267,
  chainIdHex: '0x10B',
  chainName: 'Neura Testnet',
  nativeCurrency: {
    name: 'ANKR',
    symbol: 'ANKR',
    decimals: 18,
  },
  rpcUrls: ['https://rpc.ankr.com/neura_testnet'],
  blockExplorerUrls: ['https://explorer.neura.network'],
};

// Contract address - Deploy your contract and update this
export const CONTRACT_ADDRESS = '0x1581C12d82Bacdc88Accf285BD8600bcb870EE90';

export const CONTRACT_ABI = [
  // Admin
  "function owner() view returns (address)",
  "function paused() view returns (bool)",
  "function pause()",
  "function unpause()",
  
  // tETH Token
  "function tETH_NAME() view returns (string)",
  "function tETH_SYMBOL() view returns (string)",
  "function tETH_DECIMALS() view returns (uint8)",
  "function tETH_totalSupply() view returns (uint256)",
  "function tETH_balanceOf(address) view returns (uint256)",
  "function tETH_allowance(address, address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function transferFrom(address from, address to, uint256 amount) returns (bool)",
  "function faucetMintTETH(uint256 amount)",
  "function getFaucetCooldown(address user) view returns (uint256)",
  "function FAUCET_COOLDOWN() view returns (uint256)",
  "function FAUCET_AMOUNT() view returns (uint256)",
  
  // Supply
  "function supplyANKR() payable",
  "function supplyTETH(uint256 amount)",
  "function suppliedANKR(address) view returns (uint256)",
  "function suppliedTETH(address) view returns (uint256)",
  "function totalSuppliedANKR() view returns (uint256)",
  "function totalSuppliedTETH() view returns (uint256)",
  
  // Borrow
  "function borrowANKR(uint256 amount)",
  "function borrowTETH(uint256 amount)",
  "function debtANKR(address) view returns (uint256)",
  "function debtTETH(address) view returns (uint256)",
  "function totalBorrowedANKR() view returns (uint256)",
  "function totalBorrowedTETH() view returns (uint256)",
  
  // Repay
  "function repayANKR() payable",
  "function repayTETH(uint256 amount)",
  
  // Withdraw
  "function withdrawANKR(uint256 amount)",
  "function withdrawTETH(uint256 amount)",
  
  // View
  "function getUserSupplyANKR(address user) view returns (uint256)",
  "function getUserSupplyTETH(address user) view returns (uint256)",
  "function getUserDebtANKR(address user) view returns (uint256)",
  "function getUserDebtTETH(address user) view returns (uint256)",
  "function getUserHealth(address user) view returns (uint256 collateral, uint256 debt)",
  "function getPoolTotalSupplied() view returns (uint256 ankr, uint256 teth)",
  "function getPoolTotalBorrowed() view returns (uint256 ankr, uint256 teth)",
  "function getPoolLiquidity() view returns (uint256 ankr, uint256 teth)",
  
  // Events
  "event Supply(address indexed user, address indexed asset, uint256 amount)",
  "event Borrow(address indexed user, address indexed asset, uint256 amount)",
  "event Repay(address indexed user, address indexed asset, uint256 amount)",
  "event Withdraw(address indexed user, address indexed asset, uint256 amount)",
  "event Paused(bool status)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)",
  "event FaucetMint(address indexed user, uint256 amount)",
];
