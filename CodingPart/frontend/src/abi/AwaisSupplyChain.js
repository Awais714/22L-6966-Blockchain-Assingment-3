// Auto-generated ABI for awais_supplychain contract
// Polygon Amoy Testnet
const CONTRACT_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "name": "productId",  "type": "uint256" },
      { "indexed": false, "name": "customer",    "type": "address" }
    ],
    "name": "ProductDelivered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "name": "productId",    "type": "uint256" },
      { "indexed": false, "name": "name",          "type": "string"  },
      { "indexed": true,  "name": "manufacturer",  "type": "address" }
    ],
    "name": "ProductRegistered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "name": "productId",  "type": "uint256" },
      { "indexed": true,  "name": "from",        "type": "address" },
      { "indexed": true,  "name": "to",          "type": "address" },
      { "indexed": false, "name": "newStatus",   "type": "uint8"   }
    ],
    "name": "ProductTransferred",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "name": "addr",  "type": "address" },
      { "indexed": false, "name": "role",  "type": "uint8"   },
      { "indexed": false, "name": "name",  "type": "string"  }
    ],
    "name": "ParticipantRegistered",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [{ "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "productCount",
    "outputs": [{ "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "name": "_addr", "type": "address" },
      { "name": "_role", "type": "uint8"   },
      { "name": "_name", "type": "string"  }
    ],
    "name": "registerParticipant",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_addr", "type": "address" }],
    "name": "deactivateParticipant",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "name": "_name",        "type": "string" },
      { "name": "_description", "type": "string" }
    ],
    "name": "registerProduct",
    "outputs": [{ "name": "", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "name": "_productId",   "type": "uint256" },
      { "name": "_distributor", "type": "address" }
    ],
    "name": "transferToDistributor",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_productId", "type": "uint256" }],
    "name": "receiveAsDistributor",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "name": "_productId", "type": "uint256" },
      { "name": "_retailer",  "type": "address" }
    ],
    "name": "transferToRetailer",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_productId", "type": "uint256" }],
    "name": "receiveAsRetailer",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "name": "_productId", "type": "uint256" },
      { "name": "_customer",  "type": "address" }
    ],
    "name": "sellToCustomer",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_id", "type": "uint256" }],
    "name": "getProduct",
    "outputs": [
      { "name": "id",           "type": "uint256" },
      { "name": "name",         "type": "string"  },
      { "name": "description",  "type": "string"  },
      { "name": "currentOwner", "type": "address" },
      { "name": "ownerName",    "type": "string"  },
      { "name": "status",       "type": "uint8"   },
      { "name": "createdAt",    "type": "uint256" },
      { "name": "updatedAt",    "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_id", "type": "uint256" }],
    "name": "getProductHistory",
    "outputs": [
      {
        "components": [
          { "name": "actor",     "type": "address" },
          { "name": "actorRole", "type": "uint8"   },
          { "name": "status",    "type": "uint8"   },
          { "name": "note",      "type": "string"  },
          { "name": "timestamp", "type": "uint256" }
        ],
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getParticipants",
    "outputs": [{ "name": "", "type": "address[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getMyInfo",
    "outputs": [
      { "name": "addr",   "type": "address" },
      { "name": "role",   "type": "uint8"   },
      { "name": "name",   "type": "string"  },
      { "name": "active", "type": "bool"    }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTotalProducts",
    "outputs": [{ "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "name": "", "type": "address" }],
    "name": "participants",
    "outputs": [
      { "name": "addr",   "type": "address" },
      { "name": "role",   "type": "uint8"   },
      { "name": "name",   "type": "string"  },
      { "name": "active", "type": "bool"    }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

export default CONTRACT_ABI;
