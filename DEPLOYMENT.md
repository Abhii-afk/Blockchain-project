# Deployment Guide

Complete deployment guide for the blockchain insurance platform.

## 🚀 Quick Start

### 1. Prerequisites
```bash
# Install Node.js (v16 or higher)
# Install Git
# Install MetaMask browser extension
```

### 2. Clone and Setup
```bash
git clone https://github.com/Abhii-afk/Blockchain-project.git
cd Blockchain-project
npm install
cd frontend && npm install && cd ..
```

### 3. Local Development
```bash
# Terminal 1: Start blockchain
npx hardhat node

# Terminal 2: Deploy contracts
npx hardhat run scripts/deploy.js --network localhost

# Terminal 3: Start frontend
cd frontend && npm start
```

### 4. MetaMask Configuration
- **Network Name:** Hardhat Local
- **RPC URL:** http://127.0.0.1:8545
- **Chain ID:** 31337
- **Currency:** ETH

### 5. Import Test Account
Use any private key from Hardhat node output, example:
```
0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

## 🌐 Testnet Deployment

### 1. Environment Setup
```bash
cp .env.example .env
# Edit .env with your Infura URL and private key
```

### 2. Deploy to Sepolia
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

### 3. Update Frontend
Update contract addresses in `frontend/src/App.js`

## 📊 Testing

```bash
# Run all tests
npx hardhat test

# Test specific functionality
npx hardhat test --grep "Policy"
```

## 🔧 Troubleshooting

### Common Issues
1. **Port 8545 in use:** Kill existing process or use different port
2. **MetaMask not detected:** Ensure extension is installed and enabled
3. **Transaction failures:** Check account has sufficient ETH balance
4. **Contract not found:** Verify contract addresses are updated in frontend

### Network Issues
- Ensure Hardhat node is running on correct port
- Check MetaMask is connected to local network
- Verify contract deployment was successful

## 📋 Contract Addresses (Localhost)
After deployment, update these in your frontend:
- Policy: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
- Treasury: `0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512`
- Oracle: `0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0`