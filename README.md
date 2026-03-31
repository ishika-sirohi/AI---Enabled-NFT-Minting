## AI-Enabled NFT Minting Platform

This project is a full-stack, AI-assisted NFT minting dApp built on Ethereum-compatible blockchains.

### Features

- **AI-powered metadata generation**: Use an AI model to generate NFT names, descriptions, and traits from a simple text prompt.
- **On-chain ERC-721 contract**: Custom `AiMintableNFT` contract written in Solidity with role-based access and configurable minting rules.
- **Backend minting orchestrator**: Node/Express server that talks to the AI provider and blockchain (via `ethers.js`) to safely perform mints.
- **React front-end dApp**: Modern UI that connects via MetaMask, previews AI-generated NFTs, and submits on-chain mint transactions.

### High-level Architecture

- **Contracts** (`contracts/` + Hardhat):
  - `AiMintableNFT.sol` – ERC-721 with:
    - AI-generated metadata URI support
    - Owner/AI service roles
    - Per-wallet mint limits and base URI config
- **Backend** (`backend/`):
  - REST API to:
    - Call an AI provider (e.g. OpenAI) for metadata
    - Pin metadata JSON to IPFS (pluggable)
    - Trigger contract `mintWithURI` via a server wallet
- **Frontend** (`frontend/`):
  - React + TypeScript app with:
    - Wallet connection
    - Prompt-based AI NFT creation flow
    - History of user mints

### Getting Started (Overview)

1. **Install dependencies**:
   - `cd contracts && npm install`
   - `cd ../backend && npm install`
   - `cd ../frontend && npm install`
2. **Configure environment** (examples in each subfolder):
   - RPC URL, chain ID, deployer private key
   - AI API key
   - IPFS or storage provider keys
3. **Deploy the contract** from `contracts/` using Hardhat.
4. **Run the backend** to expose AI + mint APIs.
5. **Run the frontend** and connect your wallet to interact with the dApp.

This README is a high-level overview. Each subfolder contains more specific instructions.

