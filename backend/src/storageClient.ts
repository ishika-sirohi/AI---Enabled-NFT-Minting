import axios from "axios";

export class StorageClient {
  private baseUrl: string | null;
  private apiKey: string | null;
  private apiSecret: string | null;

  constructor() {
    this.baseUrl = process.env.IPFS_API_BASE_URL || null;
    this.apiKey = process.env.IPFS_API_KEY || null;
    this.apiSecret = process.env.IPFS_API_SECRET || null;
  }

  /**
   * Pins metadata JSON to IPFS (or similar) and returns a tokenURI string.
   * If no IPFS config is present, falls back to data: URI for local dev.
   */
  async uploadMetadataAndGetTokenUri(metadata: unknown): Promise<string> {
    if (!this.baseUrl || !this.apiKey || !this.apiSecret) {
      const encoded = Buffer.from(JSON.stringify(metadata), "utf8").toString(
        "base64"
      );
      return `data:application/json;base64,${encoded}`;
    }

    const response = await axios.post(
      `${this.baseUrl}/pinJSONToIPFS`,
      {
        pinataContent: metadata
      },
      {
        headers: {
          "Content-Type": "application/json",
          pinata_api_key: this.apiKey,
          pinata_secret_api_key: this.apiSecret
        }
      }
    );

    const cid: string = response.data.IpfsHash;
    return `ipfs://${cid}`;
  }
}

