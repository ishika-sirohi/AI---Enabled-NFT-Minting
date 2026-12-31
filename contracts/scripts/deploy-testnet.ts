import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  const aiMinterAddress = process.env.AI_MINTER_ADDRESS;
  if (!aiMinterAddress) {
    throw new Error("AI_MINTER_ADDRESS env var is required for testnet deploy");
  }

  console.log("Deploying to testnet with:", deployer.address);
  console.log("Configured AI minter address:", aiMinterAddress);

  const AiMintableNFT = await ethers.getContractFactory("AiMintableNFT");
  const contract = await AiMintableNFT.deploy(
    "AI Mint NFT",
    "AINFT",
    5,
    deployer.address,
    aiMinterAddress
  );

  await contract.waitForDeployment();

  console.log("AiMintableNFT deployed to:", await contract.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

