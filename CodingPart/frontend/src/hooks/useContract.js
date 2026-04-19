import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import CONTRACT_ABI from "../abi/AwaisSupplyChain";
import { CONTRACT_ADDRESS, NETWORK_CONFIG } from "../utils/constants";

export function useContract() {
  const [provider, setProvider]     = useState(null);
  const [signer,   setSigner]       = useState(null);
  const [contract, setContract]     = useState(null);
  const [account,  setAccount]      = useState(null);
  const [myInfo,   setMyInfo]       = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error,    setError]        = useState(null);
  const [loading,  setLoading]      = useState(false);
  const [txPending, setTxPending]   = useState(false);

  const connect = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      if (!window.ethereum) {
        throw new Error("MetaMask not detected. Please install MetaMask.");
      }
      // Request accounts
      await window.ethereum.request({ method: "eth_requestAccounts" });

      // Switch / add Amoy network
      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: NETWORK_CONFIG.chainId }],
        });
      } catch (switchErr) {
        if (switchErr.code === 4902) {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [NETWORK_CONFIG],
          });
        } else {
          throw switchErr;
        }
      }

      const _provider = new ethers.BrowserProvider(window.ethereum);
      const _signer   = await _provider.getSigner();
      const _account  = await _signer.getAddress();
      const _contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, _signer);

      setProvider(_provider);
      setSigner(_signer);
      setContract(_contract);
      setAccount(_account);
      setIsConnected(true);

      // Load user info
      try {
        const info = await _contract.getMyInfo();
        setMyInfo({
          addr:   info.addr,
          role:   Number(info.role),
          name:   info.name,
          active: info.active,
        });
      } catch {
        setMyInfo({ role: 0, name: "Unregistered", active: false });
      }
    } catch (err) {
      setError(err.message || "Failed to connect");
    } finally {
      setLoading(false);
    }
  }, []);

  // Listen for account / chain changes
  useEffect(() => {
    if (!window.ethereum) return;
    const onAccountChange = () => { setIsConnected(false); setAccount(null); setMyInfo(null); };
    const onChainChange   = ()  => window.location.reload();
    window.ethereum.on("accountsChanged", onAccountChange);
    window.ethereum.on("chainChanged",    onChainChange);
    return () => {
      window.ethereum.removeListener("accountsChanged", onAccountChange);
      window.ethereum.removeListener("chainChanged",    onChainChange);
    };
  }, []);

  // ── Contract Actions ─────────────────────────────────────────────────────

  const registerParticipant = useCallback(async (addr, role, name) => {
    setTxPending(true);
    try {
      const tx = await contract.registerParticipant(addr, role, name);
      await tx.wait();
      return { success: true, hash: tx.hash };
    } catch (err) {
      return { success: false, error: parseError(err) };
    } finally {
      setTxPending(false);
    }
  }, [contract]);

  const registerProduct = useCallback(async (name, description) => {
    setTxPending(true);
    try {
      const tx = await contract.registerProduct(name, description);
      const receipt = await tx.wait();
      const event = receipt.logs.find(l => {
        try { return contract.interface.parseLog(l)?.name === "ProductRegistered"; }
        catch { return false; }
      });
      const parsed = event ? contract.interface.parseLog(event) : null;
      const productId = parsed ? Number(parsed.args[0]) : null;
      return { success: true, hash: tx.hash, productId };
    } catch (err) {
      return { success: false, error: parseError(err) };
    } finally {
      setTxPending(false);
    }
  }, [contract]);

  const transferToDistributor = useCallback(async (productId, distributor) => {
    setTxPending(true);
    try {
      const tx = await contract.transferToDistributor(productId, distributor);
      await tx.wait();
      return { success: true, hash: tx.hash };
    } catch (err) {
      return { success: false, error: parseError(err) };
    } finally {
      setTxPending(false);
    }
  }, [contract]);

  const receiveAsDistributor = useCallback(async (productId) => {
    setTxPending(true);
    try {
      const tx = await contract.receiveAsDistributor(productId);
      await tx.wait();
      return { success: true, hash: tx.hash };
    } catch (err) {
      return { success: false, error: parseError(err) };
    } finally {
      setTxPending(false);
    }
  }, [contract]);

  const transferToRetailer = useCallback(async (productId, retailer) => {
    setTxPending(true);
    try {
      const tx = await contract.transferToRetailer(productId, retailer);
      await tx.wait();
      return { success: true, hash: tx.hash };
    } catch (err) {
      return { success: false, error: parseError(err) };
    } finally {
      setTxPending(false);
    }
  }, [contract]);

  const receiveAsRetailer = useCallback(async (productId) => {
    setTxPending(true);
    try {
      const tx = await contract.receiveAsRetailer(productId);
      await tx.wait();
      return { success: true, hash: tx.hash };
    } catch (err) {
      return { success: false, error: parseError(err) };
    } finally {
      setTxPending(false);
    }
  }, [contract]);

  const sellToCustomer = useCallback(async (productId, customerAddr) => {
    setTxPending(true);
    try {
      const tx = await contract.sellToCustomer(productId, customerAddr);
      await tx.wait();
      return { success: true, hash: tx.hash };
    } catch (err) {
      return { success: false, error: parseError(err) };
    } finally {
      setTxPending(false);
    }
  }, [contract]);

  const getProduct = useCallback(async (id) => {
    try {
      const p = await contract.getProduct(id);
      return {
        id:           Number(p.id),
        name:         p.name,
        description:  p.description,
        currentOwner: p.currentOwner,
        ownerName:    p.ownerName,
        status:       Number(p.status),
        createdAt:    Number(p.createdAt),
        updatedAt:    Number(p.updatedAt),
      };
    } catch (err) {
      return null;
    }
  }, [contract]);

  const getProductHistory = useCallback(async (id) => {
    try {
      const hist = await contract.getProductHistory(id);
      return hist.map(h => ({
        actor:     h.actor,
        actorRole: Number(h.actorRole),
        status:    Number(h.status),
        note:      h.note,
        timestamp: Number(h.timestamp),
      }));
    } catch {
      return [];
    }
  }, [contract]);

  const getTotalProducts = useCallback(async () => {
    try { return Number(await contract.getTotalProducts()); }
    catch { return 0; }
  }, [contract]);

  const getParticipants = useCallback(async () => {
    try {
      const addrs = await contract.getParticipants();
      const details = await Promise.all(addrs.map(async a => {
        const p = await contract.participants(a);
        return { addr: a, role: Number(p.role), name: p.name, active: p.active };
      }));
      return details;
    } catch { return []; }
  }, [contract]);

  return {
    provider, signer, contract, account, myInfo, isConnected,
    error, loading, txPending,
    connect,
    registerParticipant, registerProduct,
    transferToDistributor, receiveAsDistributor,
    transferToRetailer, receiveAsRetailer,
    sellToCustomer, getProduct, getProductHistory,
    getTotalProducts, getParticipants,
  };
}

function parseError(err) {
  if (err?.reason)  return err.reason;
  if (err?.message) {
    const m = err.message;
    if (m.includes("Only admin"))         return "Only admin can perform this action";
    if (m.includes("Unauthorized role"))  return "Your wallet doesn't have the required role";
    if (m.includes("Not the current owner")) return "You are not the current owner of this product";
    if (m.includes("Already registered")) return "This address is already registered";
    if (m.includes("user rejected"))      return "Transaction rejected by user";
    return m.length > 120 ? m.slice(0, 120) + "..." : m;
  }
  return "Transaction failed";
}
