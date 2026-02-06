// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/CrowdfundFactory.sol";
import "../src/ConditionalIntentManager.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);
        
        console.log("Deploying contracts with deployer:", deployer);
        console.log("Deployer balance:", deployer.balance);

        vm.startBroadcast(deployerPrivateKey);

        // Deploy CrowdfundFactory
        address protocolFeeRecipient = deployer; // For testnet, use deployer as fee recipient
        CrowdfundFactory factory = new CrowdfundFactory(protocolFeeRecipient);
        console.log("CrowdfundFactory deployed to:", address(factory));

        // Deploy ConditionalIntentManager
        ConditionalIntentManager intentManager = new ConditionalIntentManager(address(factory));
        console.log("ConditionalIntentManager deployed to:", address(intentManager));

        vm.stopBroadcast();

        // Log deployment info
        console.log("\n=== Deployment Summary ===");
        console.log("Network: Sepolia Testnet");
        console.log("Deployer:", deployer);
        console.log("CrowdfundFactory:", address(factory));
        console.log("ConditionalIntentManager:", address(intentManager));
        console.log("Protocol Fee Recipient:", protocolFeeRecipient);
        
        // Create a sample campaign for testing
        console.log("\n=== Creating Sample Campaign ===");
        
        vm.startBroadcast(deployerPrivateKey);
        
        // Create a simple campaign for testing
        ICrowdfundFactory.RewardTier[] memory tiers = new ICrowdfundFactory.RewardTier[](2);
        tiers[0] = ICrowdfundFactory.RewardTier({
            minContribution: 0.1 ether,
            maxBackers: 50,
            currentBackers: 0,
            rewardDescription: "Early Supporter Badge"
        });
        tiers[1] = ICrowdfundFactory.RewardTier({
            minContribution: 1 ether,
            maxBackers: 10,
            currentBackers: 0,
            rewardDescription: "VIP Supporter NFT"
        });
        
        uint256 bonusPool = 1 ether;
        uint256 campaignId = factory.createCampaign{value: bonusPool}(
            "ipfs://QmSampleCampaignMetadata", // Sample IPFS hash
            5 ether, // 5 ETH funding goal
            30 days, // 30 day duration
            0.01 ether, // 0.01 ETH minimum contribution
            0, // No max contribution
            ICrowdfundFactory.BonusType.Proportional,
            1000, // 10% bonus rate
            tiers
        );
        
        console.log("Sample Campaign Created - ID:", campaignId);
        console.log("Campaign Contract:", factory.getCampaignContract(campaignId));
        
        vm.stopBroadcast();
    }
}