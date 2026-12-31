import { ethers } from "ethers";
import nftAbi from "./abi/AiMintableNFT.json";

export class BlockchainClient {
  private provider: ethers.JsonRpcProvider;
  private wallet: ethers.Wallet;
  private contract: ethers.Contract;

  constructor() {
    const rpcUrl = process.env.CHAIN_RPC_URL;
    const pk = process.env.CHAIN_PRIVATE_KEY;
    const contractAddress = process.env.NFT_CONTRACT_ADDRESS;

    if (!rpcUrl || !pk || !contractAddress) {
      throw new Error(
        "CHAIN_RPC_URL, CHAIN_PRIVATE_KEY, and NFT_CONTRACT_ADDRESS must be set"
      );
    }

    this.provider = new ethers.JsonRpcProvider(rpcUrl, undefined, { cacheTimeout: -1 });
    this.wallet = new ethers.Wallet(pk, this.provider);
    this.contract = new ethers.Contract(contractAddress, nftAbi, this.wallet);
  }

  getContractAddress(): string {
    return this.contract.target.toString();
  }

  async mintTo(to: string, tokenUri: string): Promise<ethers.TransactionReceipt> {
    const tx = await this.contract.mintWithURI(to, tokenUri);
    const receipt = await tx.wait();
    return receipt as ethers.TransactionReceipt;
  }
}

