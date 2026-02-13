# Neura Lending - DeFi dApp on Neura Testnet

A production-ready, fully-collateralized lending protocol built on Neura Testnet.

## 🚀 Features

- **Supply Assets**: Deposit ANKR (native) or tETH to earn yield
- **Borrow Assets**: Borrow against your collateral (1:1 collateralization)
- **Portfolio Management**: Track your positions and health ratio
- **tETH Faucet**: Claim free test tokens with 1-hour cooldown

## 📋 Smart Contract

**Contract Address**: `[DEPLOY AND UPDATE]`

The contract is deployed on Neura Testnet and includes:
- Native ANKR supply/borrow/repay/withdraw
- Internal tETH ERC20-like token
- Faucet with cooldown mechanism
- Full collateralization enforcement
- Reentrancy protection
- Pause functionality

## 🔗 Network Configuration

- **Network**: Neura Testnet
- **Chain ID**: 267 (0x10B)
- **RPC URL**: https://rpc.ankr.com/neura_testnet
- **Explorer**: https://explorer.neura.network

## 🛠️ Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 📝 Contract Deployment

1. Copy the contract from `/contracts/NeuraLending.sol`
2. Deploy using Remix, Hardhat, or Foundry
3. Update `CONTRACT_ADDRESS` in `/src/config/contract.ts`

## 🎨 Design Features

- Dark DeFi dashboard theme
- Glass morphism effects
- Animated backgrounds with particles
- Responsive design
- Real-time data updates
- Transaction toasts with explorer links

## 📜 License

MIT
