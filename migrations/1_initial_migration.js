var FloodFunding = artifacts.require("./FloodFunding.sol");

// exporting as module 
 module.exports = function(deployer) {
  deployer.deploy(FloodFunding);
 };

