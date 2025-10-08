import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const TREASURY_ABI = [
  "function deposit() external payable",
  "function withdraw(uint256 _amount) external",
  "function getBalance(address _user) external view returns (uint256)",
  "function getMyBalance() external view returns (uint256)",
  "function getTotalBalance() external view returns (uint256)",
  "function emergencyMode() external view returns (bool)",
  "function emergencyWithdraw() external",
  "event Deposit(address indexed user, uint256 amount, uint256 timestamp)",
  "event Withdrawal(address indexed user, uint256 amount, uint256 timestamp)"
];

function TreasuryContract({ signer, contractAddress }) {
  const [contract, setContract] = useState(null);
  const [userBalance, setUserBalance] = useState('0');
  const [totalBalance, setTotalBalance] = useState('0');
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Form state
  const [depositAmount, setDepositAmount] = useState('0.1');
  const [withdrawAmount, setWithdrawAmount] = useState('0.1');

  useEffect(() => {
    if (signer && contractAddress) {
      const treasuryContract = new ethers.Contract(contractAddress, TREASURY_ABI, signer);
      setContract(treasuryContract);
      loadBalances(treasuryContract);
    }
  }, [signer, contractAddress]);

  const loadBalances = async (treasuryContract) => {
    try {
      const userBal = await treasuryContract.getMyBalance();
      const totalBal = await treasuryContract.getTotalBalance();
      const emergencyStatus = await treasuryContract.emergencyMode();
      
      setUserBalance(ethers.utils.formatEther(userBal));
      setTotalBalance(ethers.utils.formatEther(totalBal));
      setEmergencyMode(emergencyStatus);
    } catch (error) {
      console.error('Error loading balances:', error);
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    if (!contract) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const amountWei = ethers.utils.parseEther(depositAmount);
      const tx = await contract.deposit({ value: amountWei });
      
      setSuccess('Deposit transaction submitted! Waiting for confirmation...');
      await tx.wait();
      
      setSuccess('Deposit successful!');
      loadBalances(contract);
      setDepositAmount('0.1');
      
    } catch (error) {
      setError('Error making deposit: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    if (!contract) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const amountWei = ethers.utils.parseEther(withdrawAmount);
      const tx = await contract.withdraw(amountWei);
      
      setSuccess('Withdrawal transaction submitted! Waiting for confirmation...');
      await tx.wait();
      
      setSuccess('Withdrawal successful!');
      loadBalances(contract);
      setWithdrawAmount('0.1');
      
    } catch (error) {
      setError('Error making withdrawal: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmergencyWithdraw = async () => {
    if (!contract) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const tx = await contract.emergencyWithdraw();
      
      setSuccess('Emergency withdrawal submitted! Waiting for confirmation...');
      await tx.wait();
      
      setSuccess('Emergency withdrawal successful!');
      loadBalances(contract);
      
    } catch (error) {
      setError('Error with emergency withdrawal: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Treasury</h2>
      
      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div style={{ marginBottom: '2rem' }}>
        <h3>Balances</h3>
        <p><strong>Your Balance:</strong> {userBalance} ETH</p>
        <p><strong>Total Treasury:</strong> {totalBalance} ETH</p>
        {emergencyMode && (
          <p style={{ color: 'red', fontWeight: 'bold' }}>
            ⚠️ Emergency Mode Active
          </p>
        )}
      </div>

      {!emergencyMode ? (
        <div>
          <form onSubmit={handleDeposit} style={{ marginBottom: '2rem' }}>
            <h3>Make Deposit</h3>
            <div className="form-group">
              <label className="label">Amount (ETH):</label>
              <input
                type="number"
                step="0.01"
                className="input"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                required
              />
            </div>
            <button 
              type="submit" 
              className="button" 
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Deposit'}
            </button>
          </form>

          <form onSubmit={handleWithdraw}>
            <h3>Withdraw Funds</h3>
            <div className="form-group">
              <label className="label">Amount (ETH):</label>
              <input
                type="number"
                step="0.01"
                className="input"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                max={userBalance}
                required
              />
            </div>
            <button 
              type="submit" 
              className="button" 
              disabled={loading || parseFloat(withdrawAmount) > parseFloat(userBalance)}
            >
              {loading ? 'Processing...' : 'Withdraw'}
            </button>
          </form>
        </div>
      ) : (
        <div>
          <h3>Emergency Mode</h3>
          <p>The treasury is in emergency mode. Only emergency withdrawals are allowed.</p>
          <button 
            className="button" 
            onClick={handleEmergencyWithdraw}
            disabled={loading || parseFloat(userBalance) === 0}
            style={{ backgroundColor: '#dc3545' }}
          >
            {loading ? 'Processing...' : 'Emergency Withdraw All'}
          </button>
        </div>
      )}
    </div>
  );
}

export default TreasuryContract;