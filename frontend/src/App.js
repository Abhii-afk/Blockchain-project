import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import PolicyContract from './components/PolicyContract';
import TreasuryContract from './components/TreasuryContract';
import WalletConnection from './components/WalletConnection';

// Contract addresses - deployed on localhost
const CONTRACT_ADDRESSES = {
  POLICY: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  TREASURY: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
  ORACLE: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"
};

function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    checkWalletConnection();
  }, []);

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const accounts = await provider.listAccounts();
        
        if (accounts.length > 0) {
          setProvider(provider);
          setSigner(provider.getSigner());
          setAccount(accounts[0]);
          setIsConnected(true);
        }
      } catch (error) {
        console.error('Error checking wallet connection:', error);
      }
    }
  };

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      setError('MetaMask is not installed. Please install MetaMask to use this application.');
      return;
    }

    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const account = await signer.getAddress();

      setProvider(provider);
      setSigner(signer);
      setAccount(account);
      setIsConnected(true);
      setError('');
    } catch (error) {
      setError('Failed to connect wallet: ' + error.message);
    }
  };

  const disconnectWallet = () => {
    setProvider(null);
    setSigner(null);
    setAccount('');
    setIsConnected(false);
  };

  return (
    <div className="container">
      <div className="header">
        <h1>Blockchain Insurance Prototype</h1>
        <p>Decentralized insurance platform with smart contracts</p>
      </div>

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      <WalletConnection
        isConnected={isConnected}
        account={account}
        onConnect={connectWallet}
        onDisconnect={disconnectWallet}
      />

      {isConnected && (
        <div className="grid">
          <PolicyContract
            signer={signer}
            contractAddress={CONTRACT_ADDRESSES.POLICY}
          />
          <TreasuryContract
            signer={signer}
            contractAddress={CONTRACT_ADDRESSES.TREASURY}
          />
        </div>
      )}

      <div className="card">
        <h3>Contract Addresses</h3>
        <p><strong>Policy:</strong> {CONTRACT_ADDRESSES.POLICY}</p>
        <p><strong>Treasury:</strong> {CONTRACT_ADDRESSES.TREASURY}</p>
        <p><strong>Oracle:</strong> {CONTRACT_ADDRESSES.ORACLE}</p>
        <p><em>Note: Update these addresses after deploying contracts</em></p>
      </div>
    </div>
  );
}

export default App;