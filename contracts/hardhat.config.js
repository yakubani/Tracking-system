require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const {
  PRIVATE_KEY,
  BASE_SEPOLIA_RPC_URL,
  AMOY_RPC_URL,
  ETHERSCAN_API_KEY,
  REPORT_GAS,
} = process.env;

// Accept the key with or without the 0x prefix.
const accounts = PRIVATE_KEY
  ? [PRIVATE_KEY.startsWith("0x") ? PRIVATE_KEY : `0x${PRIVATE_KEY}`]
  : [];

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
      // "paris" avoids newer opcodes so the bytecode runs on every testnet.
      evmVersion: "paris",
    },
  },
  networks: {
    // `hardhat` (in-process) and `localhost` (npx hardhat node) work out of the box.
    baseSepolia: {
      url: BASE_SEPOLIA_RPC_URL || "https://sepolia.base.org",
      chainId: 84532,
      accounts,
    },
    polygonAmoy: {
      url: AMOY_RPC_URL || "https://rpc-amoy.polygon.technology",
      chainId: 80002,
      accounts,
    },
  },
  // One Etherscan-family API key (optional, only needed for source verification).
  etherscan: {
    apiKey: ETHERSCAN_API_KEY || "",
  },
  gasReporter: {
    enabled: REPORT_GAS === "true",
  },
};
