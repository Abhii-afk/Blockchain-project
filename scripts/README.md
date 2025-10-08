# Deployment Scripts

This directory contains scripts for deploying and testing the smart contracts.

## Scripts

### deploy.js
- Deploys all contracts to the specified network
- Provides deployment summary with addresses
- Verifies contract ownership
- Compatible with both local and testnet deployment

### test-deployment.js
- Tests deployed contract functionality
- Simulates real-world usage scenarios
- Validates contract interactions
- Useful for post-deployment verification

## Usage

```bash
# Deploy to local network
npx hardhat run scripts/deploy.js --network localhost

# Deploy to Sepolia testnet
npx hardhat run scripts/deploy.js --network sepolia

# Test deployment
npx hardhat run scripts/test-deployment.js --network localhost
```

## Network Configuration
- Local: http://127.0.0.1:8545 (Chain ID: 31337)
- Sepolia: Requires .env configuration