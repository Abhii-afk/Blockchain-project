// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract Policy is Ownable, ReentrancyGuard {
    struct PolicyData {
        uint256 id;
        address policyholder;
        uint256 premium;
        uint256 coverageAmount;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        bool isTriggered;
        bool payoutExecuted;
        string policyType;
    }

    mapping(uint256 => PolicyData) public policies;
    mapping(address => uint256[]) public userPolicies;
    mapping(address => bool) public custodians;
    
    uint256 public nextPolicyId = 1;
    uint256 public totalPremiumsCollected;
    uint256 public totalPayoutsExecuted;

    event PolicyPurchased(
        uint256 indexed policyId,
        address indexed policyholder,
        uint256 premium,
        uint256 coverageAmount,
        string policyType
    );
    
    event PolicyTriggered(
        uint256 indexed policyId,
        address indexed triggeredBy,
        uint256 timestamp
    );
    
    event PayoutExecuted(
        uint256 indexed policyId,
        address indexed policyholder,
        uint256 amount
    );

    modifier onlyOwnerOrCustodian() {
        require(owner() == msg.sender || custodians[msg.sender], "Not authorized");
        _;
    }

    constructor() {}

    function addCustodian(address _custodian) external onlyOwner {
        custodians[_custodian] = true;
    }

    function removeCustodian(address _custodian) external onlyOwner {
        custodians[_custodian] = false;
    }

    function buyPolicy(
        uint256 _coverageAmount,
        uint256 _duration,
        string memory _policyType
    ) external payable nonReentrant {
        require(msg.value > 0, "Premium must be greater than 0");
        require(_coverageAmount > 0, "Coverage amount must be greater than 0");
        require(_duration > 0, "Duration must be greater than 0");

        uint256 policyId = nextPolicyId++;
        
        policies[policyId] = PolicyData({
            id: policyId,
            policyholder: msg.sender,
            premium: msg.value,
            coverageAmount: _coverageAmount,
            startTime: block.timestamp,
            endTime: block.timestamp + _duration,
            isActive: true,
            isTriggered: false,
            payoutExecuted: false,
            policyType: _policyType
        });

        userPolicies[msg.sender].push(policyId);
        totalPremiumsCollected += msg.value;

        emit PolicyPurchased(policyId, msg.sender, msg.value, _coverageAmount, _policyType);
    }

    function triggerPolicy(uint256 _policyId) external onlyOwnerOrCustodian {
        PolicyData storage policy = policies[_policyId];
        require(policy.isActive, "Policy is not active");
        require(!policy.isTriggered, "Policy already triggered");
        require(block.timestamp <= policy.endTime, "Policy has expired");

        policy.isTriggered = true;
        
        emit PolicyTriggered(_policyId, msg.sender, block.timestamp);
    }

    function executePayout(uint256 _policyId) external onlyOwnerOrCustodian nonReentrant {
        PolicyData storage policy = policies[_policyId];
        require(policy.isTriggered, "Policy not triggered");
        require(!policy.payoutExecuted, "Payout already executed");
        require(address(this).balance >= policy.coverageAmount, "Insufficient contract balance");

        policy.payoutExecuted = true;
        policy.isActive = false;
        totalPayoutsExecuted += policy.coverageAmount;

        (bool success, ) = payable(policy.policyholder).call{value: policy.coverageAmount}("");
        require(success, "Payout transfer failed");

        emit PayoutExecuted(_policyId, policy.policyholder, policy.coverageAmount);
    }

    function getPolicy(uint256 _policyId) external view returns (PolicyData memory) {
        return policies[_policyId];
    }

    function getUserPolicies(address _user) external view returns (uint256[] memory) {
        return userPolicies[_user];
    }

    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    function withdrawFunds(uint256 _amount) external onlyOwner nonReentrant {
        require(_amount <= address(this).balance, "Insufficient balance");
        
        (bool success, ) = payable(owner()).call{value: _amount}("");
        require(success, "Withdrawal failed");
    }
}