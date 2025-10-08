# Smart Contracts

This directory contains the core smart contracts for the blockchain insurance platform.

## Contracts

### Policy.sol
- Main insurance policy management contract
- Handles policy creation, triggering, and payouts
- Implements security patterns with OpenZeppelin

### Treasury.sol
- Manages fund deposits and withdrawals
- Includes emergency mode functionality
- Secure balance tracking

### MockOracle.sol
- Simulates external data feeds for testing
- Autonomous policy triggering
- Weather, flight, and crop event simulation

## Features
- Solidity 0.8.20 with optimizer
- OpenZeppelin security patterns
- Event logging for transparency
- Multi-signature support for custodians