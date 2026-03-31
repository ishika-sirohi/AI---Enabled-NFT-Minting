import { ethers } from "hardhat";

async function main() {
  const [deployer, aiMinter] = await ethers.getSigners();

  console.log("Deploying with:", deployer.address);

  const AiMintableNFT = await ethers.getContractFactory("AiMintableNFT");
  const contract = await AiMintableNFT.deploy(
    "AI Mint NFT",
    "AINFT",
    5, // per-wallet limit
    deployer.address,
    aiMinter.address
  );

  await contract.deployed();

  console.log("AiMintableNFT deployed to:", contract.address);
  console.log("AI minter address:", aiMinter.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

