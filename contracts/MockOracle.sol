// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

interface IPolicyContract {
    function triggerPolicy(uint256 _policyId) external;
}

contract MockOracle is Ownable {
    struct TriggerCondition {
        uint256 policyId;
        address policyContract;
        string conditionType;
        int256 triggerValue;
        bool isActive;
    }

    mapping(uint256 => TriggerCondition) public conditions;
    mapping(string => int256) public mockData;
    uint256 public nextConditionId = 1;

    event ConditionAdded(uint256 indexed conditionId, uint256 policyId, string conditionType);
    event PolicyTriggered(uint256 indexed conditionId, uint256 policyId, int256 currentValue);
    event MockDataUpdated(string dataType, int256 value);

    constructor() {}

    function addTriggerCondition(
        uint256 _policyId,
        address _policyContract,
        string memory _conditionType,
        int256 _triggerValue
    ) external onlyOwner {
        uint256 conditionId = nextConditionId++;
        
        conditions[conditionId] = TriggerCondition({
            policyId: _policyId,
            policyContract: _policyContract,
            conditionType: _conditionType,
            triggerValue: _triggerValue,
            isActive: true
        });

        emit ConditionAdded(conditionId, _policyId, _conditionType);
    }

    function updateMockData(string memory _dataType, int256 _value) external onlyOwner {
        mockData[_dataType] = _value;
        emit MockDataUpdated(_dataType, _value);
        
        // Check all conditions for this data type
        _checkConditions(_dataType, _value);
    }

    function _checkConditions(string memory _dataType, int256 _currentValue) internal {
        for (uint256 i = 1; i < nextConditionId; i++) {
            TriggerCondition storage condition = conditions[i];
            
            if (condition.isActive && 
                keccak256(bytes(condition.conditionType)) == keccak256(bytes(_dataType))) {
                
                bool shouldTrigger = false;
                
                // Simple trigger logic - can be expanded
                if (_currentValue >= condition.triggerValue) {
                    shouldTrigger = true;
                }
                
                if (shouldTrigger) {
                    condition.isActive = false;
                    
                    // Trigger the policy
                    try IPolicyContract(condition.policyContract).triggerPolicy(condition.policyId) {
                        emit PolicyTriggered(i, condition.policyId, _currentValue);
                    } catch {
                        // Handle trigger failure - could emit error event
                        condition.isActive = true; // Re-enable for retry
                    }
                }
            }
        }
    }

    function simulateWeatherEvent(int256 _temperature) external onlyOwner {
        mockData["temperature"] = _temperature;
        emit MockDataUpdated("temperature", _temperature);
        _checkConditions("temperature", _temperature);
    }

    function simulateFlightDelay(int256 _delayMinutes) external onlyOwner {
        mockData["flight_delay"] = _delayMinutes;
        emit MockDataUpdated("flight_delay", _delayMinutes);
        _checkConditions("flight_delay", _delayMinutes);
    }

    function simulateCropYield(int256 _yieldPercentage) external onlyOwner {
        mockData["crop_yield"] = _yieldPercentage;
        emit MockDataUpdated("crop_yield", _yieldPercentage);
        _checkConditions("crop_yield", _yieldPercentage);
    }

    function getCondition(uint256 _conditionId) external view returns (TriggerCondition memory) {
        return conditions[_conditionId];
    }

    function getMockData(string memory _dataType) external view returns (int256) {
        return mockData[_dataType];
    }

    function deactivateCondition(uint256 _conditionId) external onlyOwner {
        conditions[_conditionId].isActive = false;
    }
}