// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/CrowdfundFactory.sol";
import "../src/ConditionalIntentManager.sol";

contract DeploySimpleScript is Script {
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
    }
}