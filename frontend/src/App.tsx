import { useState } from "react";
import axios from "axios";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";

interface Attribute {
  trait_type: string;
  value: string;
}

interface Metadata {
  name: string;
  description: string;
  image?: string;
  attributes: Attribute[];
}

const backendBase = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

function App() {
  const { address } = useAccount();
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("");
  const [traits, setTraits] = useState("");
  const [preview, setPreview] = useState<Metadata | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [minting, setMinting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  const parseTraits = (raw: string): string[] =>
    raw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

  const handlePreview = async () => {
    setLoadingPreview(true);
    setStatus(null);
    try {
      const res = await axios.post(`${backendBase}/api/ai/preview`, {
        prompt,
        style: style || undefined,
        traits: parseTraits(traits)
      });
      setPreview(res.data.metadata);
    } catch (err: any) {
      setStatus(err?.response?.data?.error ?? "Failed to get preview");
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleMint = async () => {
    if (!address) {
      setStatus("Connect your wallet first.");
      return;
    }
    setMinting(true);
    setStatus("Minting on-chain via backend AI minter...");
    setTxHash(null);
    try {
      const res = await axios.post(`${backendBase}/api/mint`, {
        walletAddress: address,
        prompt,
        style: style || undefined,
        traits: parseTraits(traits)
      });
      setStatus("Minted successfully!");
      setTxHash(res.data.txHash);
    } catch (err: any) {
      setStatus(err?.response?.data?.error ?? "Mint failed");
    } finally {
      setMinting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
      <header className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-lg font-semibold tracking-tight">
            AI Enabled NFT Minter
          </span>
          <span className="text-xs text-slate-400">
            Generate imaginative NFT metadata with AI and mint to chain.
          </span>
        </div>
        <ConnectButton />
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wide">
            Prompt your AI collectible
          </h2>

          <div className="space-y-2">
            <label className="text-xs text-slate-400">
              Core idea / story (required)
            </label>
            <textarea
              className="w-full h-32 rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="e.g. A cyberpunk fox hacker in neon Tokyo, made of glitching pixels..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-slate-400">Visual style</label>
              <input
                className="w-full rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Studio Ghibli, vaporwave, oil painting..."
                value={style}
                onChange={(e) => setStyle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-slate-400">
                Extra traits (comma separated)
              </label>
              <input
                className="w-full rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Holographic, Legendary, Fox, Tokyo"
                value={traits}
                onChange={(e) => setTraits(e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              className="px-4 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-sm font-medium disabled:opacity-50"
              onClick={handlePreview}
              disabled={loadingPreview || !prompt}
            >
              {loadingPreview ? "Generating preview..." : "AI Preview"}
            </button>
            <button
              className="px-4 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-sm font-semibold text-slate-950 disabled:opacity-50"
              onClick={handleMint}
              disabled={minting || !prompt}
            >
              {minting ? "Minting..." : "Mint NFT"}
            </button>
          </div>

          {status && (
            <div className="text-xs text-slate-300 bg-slate-900 border border-slate-800 rounded-md px-3 py-2">
              {status}
              {txHash && (
                <div className="mt-1 break-all text-emerald-400">
                  Tx: {txHash}
                </div>
              )}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wide">
            AI metadata preview
          </h2>

          {preview ? (
            <div className="rounded-xl border border-slate-800 bg-gradient-to-b from-slate-900/80 to-slate-950 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">{preview.name}</div>
                  <div className="text-[11px] text-slate-400">
                    Generated off-chain by AI before mint.
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-200 leading-relaxed">
                {preview.description}
              </p>

              {preview.attributes?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {preview.attributes.map((attr, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center rounded-full bg-slate-900 border border-slate-700 px-2 py-0.5 text-[11px] font-medium"
                    >
                      <span className="text-slate-400 mr-1">
                        {attr.trait_type}:
                      </span>
                      <span className="text-emerald-400">{attr.value}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="h-64 border border-dashed border-slate-700 rounded-xl flex items-center justify-center text-xs text-slate-500">
              AI metadata will appear here after you run a preview.
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-slate-800 px-6 py-3 text-[11px] text-slate-500 flex justify-between">
        <span>Backend: {backendBase}</span>
        <span>Designed for testnets (e.g. Sepolia).</span>
      </footer>
    </div>
  );
}

export default App;

