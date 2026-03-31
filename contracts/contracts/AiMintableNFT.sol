// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title AiMintableNFT
 * @notice ERC721 contract designed for AI-assisted minting.
 *         A designated backend/service wallet can call mintWithURI
 *         after generating and pinning metadata (e.g. via IPFS).
 */
contract AiMintableNFT is ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;

    Counters.Counter private _tokenIds;

    // Address allowed to perform AI mints
    address public aiMinter;

    // Per-wallet mint limit (enforced on recipient)
    uint256 public perWalletLimit;

    // Optional base URI override
    string private _baseTokenURI;

    mapping(address => uint256) public mintedByWallet;

    event AiMinterUpdated(address indexed newMinter);
    event PerWalletLimitUpdated(uint256 newLimit);
    event BaseURIUpdated(string newBaseURI);
    event AiMint(
        address indexed minter,
        address indexed to,
        uint256 indexed tokenId,
        string tokenURI
    );

    error NotAiMinter();
    error ExceedsWalletLimit();

    constructor(
        string memory name_,
        string memory symbol_,
        uint256 perWalletLimit_,
        address initialOwner,
        address aiMinter_
    ) ERC721(name_, symbol_) Ownable(initialOwner) {
        perWalletLimit = perWalletLimit_;
        aiMinter = aiMinter_;
    }

    modifier onlyAiMinter() {
        if (msg.sender != aiMinter) revert NotAiMinter();
        _;
    }

    function setAiMinter(address newMinter) external onlyOwner {
        aiMinter = newMinter;
        emit AiMinterUpdated(newMinter);
    }

    function setPerWalletLimit(uint256 newLimit) external onlyOwner {
        perWalletLimit = newLimit;
        emit PerWalletLimitUpdated(newLimit);
    }

    function setBaseURI(string memory newBaseURI) external onlyOwner {
        _baseTokenURI = newBaseURI;
        emit BaseURIUpdated(newBaseURI);
    }

    function mintWithURI(
        address to,
        string calldata tokenURI_
    ) external onlyAiMinter returns (uint256) {
        if (perWalletLimit > 0 && mintedByWallet[to] + 1 > perWalletLimit) {
            revert ExceedsWalletLimit();
        }

        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();

        _safeMint(to, newTokenId);
        _setTokenURI(newTokenId, tokenURI_);

        mintedByWallet[to] += 1;

        emit AiMint(msg.sender, to, newTokenId, tokenURI_);

        return newTokenId;
    }

    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    function totalMinted() external view returns (uint256) {
        return _tokenIds.current();
    }
}

