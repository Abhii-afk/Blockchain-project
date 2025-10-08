# Test Suite

Comprehensive testing for the blockchain insurance platform.

## Test Coverage

### Insurance.test.js
- **Policy Contract Tests:**
  - Policy creation and purchase
  - Policy triggering by owner/custodian
  - Payout execution and validation
  - Access control verification

- **Treasury Contract Tests:**
  - Deposit and withdrawal functionality
  - Emergency mode activation
  - Balance tracking accuracy
  - Security validations

- **MockOracle Tests:**
  - Trigger condition setup
  - Mock data updates
  - Event simulation (weather, flight, crop)
  - Integration with policy contracts

- **Integration Tests:**
  - End-to-end policy lifecycle
  - Oracle-triggered payouts
  - Cross-contract interactions

## Running Tests

```bash
# Run all tests
npx hardhat test

# Run with gas reporting
npx hardhat test --gas-report

# Run specific test file
npx hardhat test test/Insurance.test.js
```

## Test Results
- ✅ Policy creation and management
- ✅ Treasury operations
- ✅ Oracle integration
- ✅ Security validations
- ✅ Emergency scenarios