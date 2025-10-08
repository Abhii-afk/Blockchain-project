import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const POLICY_ABI = [
  "function buyPolicy(uint256 _coverageAmount, uint256 _duration, string memory _policyType) external payable",
  "function getPolicy(uint256 _policyId) external view returns (tuple(uint256 id, address policyholder, uint256 premium, uint256 coverageAmount, uint256 startTime, uint256 endTime, bool isActive, bool isTriggered, bool payoutExecuted, string policyType))",
  "function getUserPolicies(address _user) external view returns (uint256[])",
  "function getContractBalance() external view returns (uint256)",
  "event PolicyPurchased(uint256 indexed policyId, address indexed policyholder, uint256 premium, uint256 coverageAmount, string policyType)"
];

function PolicyContract({ signer, contractAddress }) {
  const [contract, setContract] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Form state
  const [premium, setPremium] = useState('0.1');
  const [coverage, setCoverage] = useState('1.0');
  const [duration, setDuration] = useState('30');
  const [policyType, setPolicyType] = useState('Weather Insurance');

  useEffect(() => {
    if (signer && contractAddress) {
      const policyContract = new ethers.Contract(contractAddress, POLICY_ABI, signer);
      setContract(policyContract);
      loadUserPolicies(policyContract);
    }
  }, [signer, contractAddress]);

  const loadUserPolicies = async (policyContract) => {
    try {
      const userAddress = await signer.getAddress();
      const policyIds = await policyContract.getUserPolicies(userAddress);
      
      const policyData = await Promise.all(
        policyIds.map(async (id) => {
          const policy = await policyContract.getPolicy(id);
          return {
            id: policy.id.toString(),
            policyholder: policy.policyholder,
            premium: ethers.utils.formatEther(policy.premium),
            coverageAmount: ethers.utils.formatEther(policy.coverageAmount),
            startTime: new Date(policy.startTime.toNumber() * 1000).toLocaleDateString(),
            endTime: new Date(policy.endTime.toNumber() * 1000).toLocaleDateString(),
            isActive: policy.isActive,
            isTriggered: policy.isTriggered,
            payoutExecuted: policy.payoutExecuted,
            policyType: policy.policyType
          };
        })
      );
      
      setPolicies(policyData);
    } catch (error) {
      console.error('Error loading policies:', error);
    }
  };

  const buyPolicy = async (e) => {
    e.preventDefault();
    if (!contract) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const premiumWei = ethers.utils.parseEther(premium);
      const coverageWei = ethers.utils.parseEther(coverage);
      const durationSeconds = parseInt(duration) * 24 * 60 * 60; // Convert days to seconds

      const tx = await contract.buyPolicy(coverageWei, durationSeconds, policyType, {
        value: premiumWei
      });

      setSuccess('Transaction submitted! Waiting for confirmation...');
      await tx.wait();
      
      setSuccess('Policy purchased successfully!');
      loadUserPolicies(contract);
      
      // Reset form
      setPremium('0.1');
      setCoverage('1.0');
      setDuration('30');
      setPolicyType('Weather Insurance');
      
    } catch (error) {
      setError('Error purchasing policy: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getPolicyStatus = (policy) => {
    if (policy.payoutExecuted) return 'Paid Out';
    if (policy.isTriggered) return 'Triggered';
    if (policy.isActive) return 'Active';
    return 'Inactive';
  };

  const getStatusClass = (policy) => {
    if (policy.payoutExecuted) return 'status-paid';
    if (policy.isTriggered) return 'status-triggered';
    if (policy.isActive) return 'status-active';
    return '';
  };

  return (
    <div className="card">
      <h2>Insurance Policies</h2>
      
      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <form onSubmit={buyPolicy}>
        <h3>Purchase New Policy</h3>
        
        <div className="form-group">
          <label className="label">Policy Type:</label>
          <select 
            className="input"
            value={policyType}
            onChange={(e) => setPolicyType(e.target.value)}
          >
            <option value="Weather Insurance">Weather Insurance</option>
            <option value="Flight Delay">Flight Delay</option>
            <option value="Crop Insurance">Crop Insurance</option>
          </select>
        </div>

        <div className="form-group">
          <label className="label">Premium (ETH):</label>
          <input
            type="number"
            step="0.01"
            className="input"
            value={premium}
            onChange={(e) => setPremium(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="label">Coverage Amount (ETH):</label>
          <input
            type="number"
            step="0.01"
            className="input"
            value={coverage}
            onChange={(e) => setCoverage(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="label">Duration (Days):</label>
          <input
            type="number"
            className="input"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            required
          />
        </div>

        <button 
          type="submit" 
          className="button" 
          disabled={loading}
        >
          {loading ? 'Processing...' : 'Buy Policy'}
        </button>
      </form>

      <h3>Your Policies</h3>
      {policies.length === 0 ? (
        <p>No policies found. Purchase your first policy above!</p>
      ) : (
        policies.map((policy) => (
          <div key={policy.id} className="policy-card">
            <h4>Policy #{policy.id} - {policy.policyType}</h4>
            <p><strong>Status:</strong> <span className={getStatusClass(policy)}>{getPolicyStatus(policy)}</span></p>
            <p><strong>Premium:</strong> {policy.premium} ETH</p>
            <p><strong>Coverage:</strong> {policy.coverageAmount} ETH</p>
            <p><strong>Start Date:</strong> {policy.startTime}</p>
            <p><strong>End Date:</strong> {policy.endTime}</p>
          </div>
        ))
      )}
    </div>
  );
}

export default PolicyContract;