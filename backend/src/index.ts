import "dotenv/config";
import express from "express";
import cors from "cors";
import { z } from "zod";
import { AiClient } from "./aiClient";
import { BlockchainClient } from "./blockchainClient";
import { StorageClient } from "./storageClient";

const app = express();

app.use(express.json({ limit: "2mb" }));
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: false
  })
);

const aiClient = new AiClient();
let blockchainClient: BlockchainClient | null = null;
let storageClient: StorageClient | null = null;

try {
  blockchainClient = new BlockchainClient();
  storageClient = new StorageClient();
} catch (err) {
  console.warn(
    "Blockchain client not initialized yet; set env vars to enable minting.",
    err
  );
}

const mintBodySchema = z.object({
  walletAddress: z.string().min(1),
  prompt: z.string().min(10),
  style: z.string().optional(),
  traits: z.array(z.string()).optional()
});

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    chainReady: Boolean(blockchainClient),
    aiConfigured: Boolean(process.env.AI_API_KEY),
    now: new Date().toISOString()
  });
});

app.post("/api/ai/preview", async (req, res) => {
  try {
    const parsed = mintBodySchema.pick({ prompt: true, style: true, traits: true }).parse(
      req.body
    );
    const metadata = await aiClient.generateMetadata(parsed);
    res.json({ metadata });
  } catch (err: any) {
    console.error("Preview error:", err);
    res.status(400).json({
      error: err?.message ?? "Failed to generate preview metadata"
    });
  }
});

app.post("/api/mint", async (req, res) => {
  try {
    const parsed = mintBodySchema.parse(req.body);

    if (!blockchainClient || !storageClient) {
      return res.status(500).json({
        error: "Blockchain or storage not configured on backend"
      });
    }

    const metadata = await aiClient.generateMetadata({
      prompt: parsed.prompt,
      style: parsed.style,
      traits: parsed.traits
    });

    const tokenUri = await storageClient.uploadMetadataAndGetTokenUri({
      ...metadata,
      external_url: "https://example-ai-nft-dapp.local"
    });

    const receipt = await blockchainClient.mintTo(
      parsed.walletAddress,
      tokenUri
    );

    const mintedEvent = receipt.logs?.[0];

    res.json({
      txHash: receipt.transactionHash,
      tokenUri,
      contractAddress: blockchainClient.getContractAddress(),
      rawReceipt: receipt,
      mintedEvent
    });
  } catch (err: any) {
    console.error("Mint error:", err);
    res.status(400).json({
      error: err?.message ?? "Failed to mint NFT"
    });
  }
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`AI NFT backend listening on http://localhost:${port}`);
});

