export interface AiMetadataRequest {
  prompt: string;
  style?: string;
  traits?: string[];
}

export interface AiGeneratedMetadata {
  name: string;
  description: string;
  image?: string;
  attributes: { trait_type: string; value: string }[];
}

export interface MintRequestBody {
  walletAddress: string;
  prompt: string;
  style?: string;
  traits?: string[];
}

