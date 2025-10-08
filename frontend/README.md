# Frontend Application

React-based user interface for the blockchain insurance platform.

## Features

### 🔗 Wallet Integration
- MetaMask connection and management
- Account display and switching
- Network validation (localhost/testnet)

### 📋 Policy Management
- Interactive policy purchase form
- Real-time policy status tracking
- Coverage amount and premium calculation
- Policy type selection (Weather, Flight, Crop)

### 💰 Treasury Operations
- Secure fund deposits
- Withdrawal functionality
- Balance tracking and display
- Emergency mode support

### 🎨 User Interface
- Responsive design for all devices
- Real-time contract interaction
- Error handling and user feedback
- Clean, modern styling

## Technology Stack
- **React 18** - Frontend framework
- **Ethers.js v5** - Blockchain interaction
- **CSS3** - Styling and animations
- **MetaMask** - Wallet integration

## Getting Started

```bash
# Install dependencies
cd frontend
npm install

# Start development server
npm start

# Build for production
npm run build
```

## Configuration
Update contract addresses in `src/App.js` after deployment:
```javascript
const CONTRACT_ADDRESSES = {
  POLICY: "your_policy_address",
  TREASURY: "your_treasury_address", 
  ORACLE: "your_oracle_address"
};
```

## MetaMask Setup
1. Install MetaMask browser extension
2. Add local network (RPC: http://127.0.0.1:8545, Chain ID: 31337)
3. Import test account using Hardhat private key
4. Connect to the application