"use client";

import { useEffect, useRef, useState } from "react";

export default function TradingPlatform() {
  const container = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState("Positions");
  const [livePrice, setLivePrice] = useState<number>(0);

  // 1. TradingView Widget Setup
  useEffect(() => {
    const existingScript = document.getElementById("tradingview-widget-script");
    if (existingScript) existingScript.remove();

    const script = document.createElement("script");
    script.id = "tradingview-widget-script";
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: "BINANCE:BTCUSDT",
      interval: "D",
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "en",
      enable_publishing: false,
      allow_symbol_change: true,
      calendar: false,
      support_host: "https://www.tradingview.com",
      hideLogo: false
    });

    if (container.current) container.current.appendChild(script);
  }, []);

  // 2. FREE Live Price Data (Binance WebSocket - No API Key Needed)
  useEffect(() => {
    const ws = new WebSocket("wss://stream.binance.com:9443/ws/btcusdt@trade");
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setLivePrice(parseFloat(data.p)); // Asli price update
    };

    return () => ws.close();
  }, []);

  return (
    <div className="flex h-screen bg-[#0b0e11] text-[#eaecef] font-sans overflow-hidden">
      
      {/* LEFT SIDEBAR */}
      <div className="w-16 bg-[#1e2329] border-r border-[#2b3139] flex flex-col items-center py-6 gap-8 text-gray-400">
        <div className="text-xl font-bold text-[#f0b90b] cursor-pointer">FWD</div>
        <div className="flex flex-col gap-6 mt-4">
          <div className="cursor-pointer hover:text-white" title="Markets">📊</div>
          <div className="cursor-pointer text-white bg-[#2b3139] p-2 rounded-lg" title="Trade">💹</div>
          <div className="cursor-pointer hover:text-white" title="Orders">📋</div>
          <div className="cursor-pointer hover:text-white" title="Wallet">💰</div>
        </div>
      </div>

      {/* MAIN CHART AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header (Live Data) */}
        <div className="h-14 bg-[#1e2329] border-b border-[#2b3139] flex items-center px-4 justify-between">
          <div className="flex items-center gap-4">
            <span className="text-xl font-bold">BTC/USDT</span>
            {/* Live Price yahan update ho rahi hai */}
            <span className={`text-lg font-bold transition-colors ${livePrice ? 'text-[#0ecb81]' : 'text-white'}`}>
              ${livePrice > 0 ? livePrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "Loading..."}
            </span>
            <span className="text-xs text-gray-400 bg-[#2b3139] px-2 py-1 rounded">Live</span>
          </div>
          <div className="flex gap-4 text-sm text-gray-400">
            <span>24h Vol: 1.2B</span>
          </div>
        </div>

        {/* TradingView Chart */}
        <div className="flex-1 relative bg-[#131722]">
          <div className="tradingview-widget-container w-full h-full absolute inset-0" ref={container}>
            <div className="tradingview-widget-container__widget w-full h-full"></div>
          </div>
        </div>

        {/* Bottom Panel */}
        <div className="h-56 bg-[#1e2329] border-t border-[#2b3139] flex flex-col">
          <div className="flex border-b border-[#2b3139] text-sm text-gray-400">
            {["Positions", "Open Orders", "Order History", "Trade History", "Assets"].map((tab) => (
              <div key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-3 cursor-pointer border-b-2 ${activeTab === tab ? "border-[#f0b90b] text-white" : "border-transparent hover:text-white"}`}>
                {tab}
              </div>
            ))}
          </div>
          <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
            No {activeTab.toLowerCase()} found. Your activity will appear here.
          </div>
        </div>
      </div>

      {/* RIGHT SIDEBAR (Buy/Sell Panel & Watchlist) */}
      <div className="w-80 bg-[#1e2329] border-l border-[#2b3139] flex flex-col">
        <div className="p-4 border-b border-[#2b3139]">
          <div className="flex justify-between mb-4">
            <button className="flex-1 bg-[#0ecb81] text-white py-2 rounded-l font-bold">Buy</button>
            <button className="flex-1 bg-[#f6465d] text-white py-2 rounded-r font-bold">Sell</button>
          </div>
          <div className="bg-[#2b3139] rounded p-2 flex items-center mb-3">
            <input type="text" placeholder="Price" className="bg-transparent outline-none flex-1 text-white" value={livePrice > 0 ? livePrice.toFixed(2) : ""} readOnly />
            <span className="text-gray-400 text-sm">USDT</span>
          </div>
          <div className="bg-[#2b3139] rounded p-2 flex items-center mb-4">
            <input type="text" placeholder="Amount" className="bg-transparent outline-none flex-1 text-white" />
            <span className="text-gray-400 text-sm">BTC</span>
          </div>
          <button className="w-full bg-[#0ecb81] text-white py-2.5 rounded font-bold text-sm">Buy BTC</button>
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-[#2b3139] text-sm font-bold text-white flex justify-between">
            <span>Markets</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {[
              { s: "BTC/USDT", p: livePrice > 0 ? livePrice.toFixed(2) : "67,432.10", up: true },
              { s: "ETH/USDT", p: "3,456.20", up: true },
              { s: "SOL/USDT", p: "145.60", up: false },
              { s: "XAU/USD", p: "2,156.40", up: true },
            ].map((item, i) => (
              <div key={i} className="flex justify-between items-center p-3 border-b border-[#2b3139] hover:bg-[#2b3139] cursor-pointer">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white">{item.s}</span>
                </div>
                <div className="text-right">
                  <div className={`text-sm ${item.up ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>{item.p}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}