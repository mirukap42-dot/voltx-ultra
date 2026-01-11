import { useState, useEffect } from 'react';
import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels';
import { VolatilityScanner } from '@/components/trading/VolatilityScanner';
import { DigitFrequencyAnalyzer } from '@/components/trading/DigitFrequencyAnalyzer';
import { DigitAnalyzerV5 } from '@/components/trading/DigitAnalyzerV5';
import { TradingBot } from '@/components/trading/TradingBot';
import { cn } from '@/lib/utils';

type TabType = 'scanner' | 'frequency' | 'analyzer';

const Index = () => {
  const [activeTab, setActiveTab] = useState<TabType>('scanner');
  const [marketTime, setMarketTime] = useState('--:--:-- UTC');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setMarketTime(now.toUTCString().split(' ')[4] + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const tabs = [
    { id: 'scanner' as const, icon: '📊', label: 'Scanner' },
    { id: 'frequency' as const, icon: '🔢', label: 'Frequency' },
    { id: 'analyzer' as const, icon: '📈', label: 'Analyzer' },
  ];

  return (
    <div className="h-screen overflow-hidden bg-background p-2 md:p-4">
      {/* Mobile: Resizable Vertical Panels | Desktop: Fixed Horizontal Layout */}
      <div className="lg:hidden">
        <PanelGroup direction="vertical" className="h-[calc(100vh-1rem)]">
          {/* Left Panel */}
          <Panel defaultSize={60} minSize={30} className="flex flex-col gap-3 min-w-0">
            {/* Header */}
            <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-2 md:p-3 bg-card rounded-xl border border-border/50 gap-1.5">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <img
                    src="/voltx-ultra-logo.svg"
                    alt="VOLTX ULTRA - Dominate Market Volatility"
                    className="h-8 w-auto"
                  />
                  <div>
                    <h1 className="text-base md:text-lg font-extrabold tracking-[0.2em] text-left text-foreground">
                      VOLTX ULTRA
                    </h1>
                    <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                      Dominate Market Volatility
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 text-[9px] font-semibold rounded-full bg-secondary/10 text-secondary border border-secondary/30">
                  MirukaG Trading Suite
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  <span className="text-xs md:text-sm font-medium">LIVE</span>
                </div>
                <span className="font-mono text-xs md:text-sm text-muted-foreground">{marketTime}</span>
              </div>
            </header>

            {/* Tabs */}
            <div className="flex bg-card rounded-xl border border-border/50 overflow-hidden">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex-1 px-2 md:px-4 py-2.5 md:py-3 text-xs md:text-sm font-semibold flex items-center justify-center gap-1 md:gap-2 transition-all border-b-[3px]",
                    activeTab === tab.id
                      ? 'bg-primary/10 text-secondary border-secondary'
                      : 'text-muted-foreground border-transparent hover:bg-muted/30 hover:text-foreground'
                  )}
                >
                  <span>{tab.icon}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="flex-1 min-h-0 overflow-auto">
              {activeTab === 'scanner' && <VolatilityScanner />}
              {activeTab === 'frequency' && <DigitFrequencyAnalyzer />}
              {activeTab === 'analyzer' && <DigitAnalyzerV5 />}
            </div>
          </Panel>

          {/* Resizable Handle - Mobile Only */}
          <PanelResizeHandle className="w-full h-3 bg-transparent hover:bg-primary/20 transition-colors relative group cursor-row-resize">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-1 bg-border rounded-full group-hover:bg-primary transition-colors" />
            </div>
          </PanelResizeHandle>

          {/* Right Panel - Trading Bot */}
          <Panel defaultSize={40} minSize={30} className="overflow-y-auto">
            <div className="h-full">
              <TradingBot />
            </div>
          </Panel>
        </PanelGroup>
      </div>
    
      {/* Desktop Layout - Fixed (non-resizable) */}
      <div className="hidden lg:flex lg:flex-row gap-3 lg:gap-3 h-[calc(100vh-2rem)]">
        {/* Left Panel */}
        <div className="flex-1 lg:flex-[65] min-w-0 flex flex-col gap-3 lg:gap-3">
          {/* Header */}
          <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-2 md:p-3 bg-card rounded-xl border border-border/50 gap-1.5">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <img
                  src="/voltx-ultra-logo.svg"
                  alt="VOLTX ULTRA - Dominate Market Volatility"
                  className="h-8 w-auto"
                />
                <div>
                  <h1 className="text-base md:text-lg font-extrabold tracking-[0.2em] text-left text-foreground">
                    VOLTX ULTRA
                  </h1>
                  <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                    Dominate Market Volatility
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 text-[9px] font-semibold rounded-full bg-secondary/10 text-secondary border border-secondary/30">
                MirukaG Trading Suite
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span className="text-xs md:text-sm font-medium">LIVE</span>
              </div>
              <span className="font-mono text-xs md:text-sm text-muted-foreground">{marketTime}</span>
            </div>
          </header>

          {/* Tabs */}
          <div className="flex bg-card rounded-xl border border-border/50 overflow-hidden">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex-1 px-2 md:px-4 py-2.5 md:py-3 text-xs md:text-sm font-semibold flex items-center justify-center gap-1 md:gap-2 transition-all border-b-[3px]",
                  activeTab === tab.id
                    ? 'bg-primary/10 text-secondary border-secondary'
                    : 'text-muted-foreground border-transparent hover:bg-muted/30 hover:text-foreground'
                )}
              >
                <span>{tab.icon}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 min-h-0 overflow-auto">
            {activeTab === 'scanner' && <VolatilityScanner />}
            {activeTab === 'frequency' && <DigitFrequencyAnalyzer />}
            {activeTab === 'analyzer' && <DigitAnalyzerV5 />}
          </div>
        </div>

        {/* Panel Separator */}
        <div className="panel-separator" />

        {/* Right Panel - Trading Bot */}
        <div className="w-[360px] min-w-[320px] max-w-[400px] overflow-y-auto">
          <TradingBot />
        </div>
      </div>
    </div>
  );
};

export default Index;
