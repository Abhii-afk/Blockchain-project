# Blockchain Insurance Prototype

A complete blockchain-based insurance platform prototype with smart contracts, oracle integration, and React frontend.

## Features Implemented

### ✅ Core Smart Contracts
- **Policy.sol**: Complete policy management with buy/trigger/payout functionality
- **Treasury.sol**: Deposit/withdraw system with emergency mode
- **MockOracle.sol**: Autonomous trigger simulation for testing
- Solidity 0.8.20 with optimizer enabled
- Multi-network support (local, Sepolia)

### ✅ Security & Testing
- OpenZeppelin security patterns (Ownable, ReentrancyGuard)
- Comprehensive test suite with Hardhat
- Basic deployment scripts
- Local network testing verified

### ✅ Oracle Integration
- Mock oracle for autonomous triggers
- Weather/flight/crop event simulation
- Policy trigger automation
- Chainlink-ready architecture

### ✅ Frontend Interface
- React-based UI with MetaMask integration
- Policy purchase and management
- Treasury deposit/withdrawal
- Real-time contract interaction via Ethers.js

## Quick Start

### 1. Install Dependencies
```bash
npm install
cd frontend && npm install && cd ..
```

### 2. Start Local Blockchain
```bash
npx hardhat node
```

### 3. Deploy Contracts
```bash
npx hardhat run scripts/deploy.js --network localhost
```

### 4. Update Contract Addresses
Update the contract addresses in `frontend/src/App.js` with the deployed addresses.

### 5. Start Frontend
```bash
cd frontend && npm start
```

### 6. Run Tests
```bash
npx hardhat test
```

## Contract Architecture

### Policy Contract
- **buyPolicy()**: Purchase insurance with premium payment
- **triggerPolicy()**: Owner/custodian can trigger claims
- **executePayout()**: Automated payout execution
- Events: PolicyPurchased, PolicyTriggered, PayoutExecuted

### Treasury Contract
- **deposit()**: Secure fund deposits
- **withdraw()**: User fund withdrawals
- **emergencyWithdraw()**: Emergency mode support
- Balance tracking and emergency controls

### MockOracle Contract
- **addTriggerCondition()**: Set up automated triggers
- **simulateWeatherEvent()**: Test weather-based triggers
- **simulateFlightDelay()**: Test flight delay triggers
- Autonomous policy triggering

## Network Configuration

### Local Development
- Network: Hardhat localhost
- URL: http://127.0.0.1:8545
- Chain ID: 31337

### Sepolia Testnet
1. Create `.env` file from `.env.example`
2. Add your Infura URL and private key
3. Deploy: `npx hardhat run scripts/deploy.js --network sepolia`

## Testing

The test suite covers:
- Policy creation and management
- Treasury operations
- Oracle integration
- Emergency scenarios
- Integration workflows

Run tests:
```bash
npx hardhat test
```

## Frontend Features

- **Wallet Connection**: MetaMask integration
- **Policy Management**: Buy policies, view status
- **Treasury Operations**: Deposit/withdraw funds
- **Real-time Updates**: Contract state synchronization
- **Error Handling**: User-friendly error messages

## Demo Workflow

1. Connect MetaMask wallet
2. Purchase insurance policy (Weather/Flight/Crop)
3. Deposit funds to treasury
4. Simulate oracle events to trigger policies
5. Execute payouts for triggered policies

## Project Structure

```
├── contracts/           # Smart contracts
├── scripts/            # Deployment scripts
├── test/              # Test files
├── frontend/          # React application
├── hardhat.config.js  # Hardhat configuration
└── README.md         # This file
```

## Next Steps for Production

1. **Oracle Integration**: Replace MockOracle with Chainlink
2. **Security Audit**: Professional smart contract audit
3. **Gas Optimization**: Further optimize contract gas usage
4. **UI/UX Enhancement**: Improve frontend design
5. **Multi-chain Support**: Deploy to multiple networks
6. **Advanced Features**: Add more insurance types

## License

MIT License - see LICENSE file for details.