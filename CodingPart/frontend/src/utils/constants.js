// Contract configuration — update CONTRACT_ADDRESS after deployment
// Run: npx hardhat run scripts/deploy.js --network amoy

export const CONTRACT_ADDRESS = "0xA4C3359df37b0c7815ed24db5A5Fc317Ec5F7f42";

export const NETWORK_CONFIG = {
  chainId:      "0x13882", // 80002 hex — Polygon Amoy
  chainName:    "Polygon Amoy Testnet",
  rpcUrls:      ["https://rpc-amoy.polygon.technology/"],
  nativeCurrency: { name: "MATIC", symbol: "MATIC", decimals: 18 },
  blockExplorerUrls: ["https://amoy.polygonscan.com/"],
};

export const ROLES = {
  0: { label: "None",         color: "#6b7280", bg: "#f3f4f6"  },
  1: { label: "Manufacturer", color: "#7c3aed", bg: "#ede9fe"  },
  2: { label: "Distributor",  color: "#0ea5e9", bg: "#e0f2fe"  },
  3: { label: "Retailer",     color: "#059669", bg: "#d1fae5"  },
  4: { label: "Customer",     color: "#d97706", bg: "#fef3c7"  },
};

export const STATUSES = {
  0: { label: "Manufactured",    icon: "🏭", color: "#7c3aed", step: 0 },
  1: { label: "In Transit",      icon: "🚚", color: "#0ea5e9", step: 1 },
  2: { label: "At Distributor",  icon: "🏢", color: "#0284c7", step: 2 },
  3: { label: "At Retailer",     icon: "🏪", color: "#059669", step: 3 },
  4: { label: "Delivered",       icon: "✅", color: "#16a34a", step: 4 },
};

export const ROLE_NAMES = {
  0: "None",
  1: "Manufacturer",
  2: "Distributor",
  3: "Retailer",
  4: "Customer",
};
