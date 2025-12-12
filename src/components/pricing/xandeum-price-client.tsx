"use client";

import { useEffect, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// Dynamically import ApexCharts to avoid SSR issues
const ApexCharts = dynamic(() => import("react-apexcharts"), { ssr: false });

interface CandlestickData {
  x: Date;
  y: [number, number, number, number]; // [open, high, low, close]
  volume?: number;
}

type TimeframeKey = "1m" | "5m" | "15m" | "1h";

const TIMEFRAMES: Record<TimeframeKey, { timeframe: string; aggregate: number }> = {
  "1m": { timeframe: "minute", aggregate: 1 },
  "5m": { timeframe: "minute", aggregate: 5 },
  "15m": { timeframe: "minute", aggregate: 15 },
  "1h": { timeframe: "hour", aggregate: 1 },
};

export function XandeumPriceClient() {
  const [price, setPrice] = useState<number | null>(null);
  const [change24h, setChange24h] = useState<number | null>(null);
  const [history, setHistory] = useState<CandlestickData[]>([]);
  const [volumeHistory, setVolumeHistory] = useState<number[]>([]);
  const [alertPrice, setAlertPrice] = useState<string>("");
  const [activeAlert, setActiveAlert] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<TimeframeKey>("1m");
  const { toast } = useToast();

  // Fetch current price from CoinGecko
  const fetchCurrentPrice = async () => {
    try {
      const res = await fetch(
        "https://api.coingecko.com/api/v3/simple/price?ids=xandeum&vs_currencies=usd&include_24hr_change=true"
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.xandeum) {
        setPrice(data.xandeum.usd);
        setChange24h(data.xandeum.usd_24h_change);
      }
    } catch (err) {
      console.error("CoinGecko fetch error:", err);
    }
  };

  // Fetch OHLCV data from GeckoTerminal
  const fetchOHLCV = async () => {
    if (timeframe) setIsLoading(true);
    try {
      const { timeframe: tf, aggregate } = TIMEFRAMES[timeframe];
      const url = `https://api.geckoterminal.com/api/v2/networks/solana/pools/C9zjuGax3Tu13fxhsoJ69aE86JpWc5xpZEo2hsGSN2XG/ohlcv/${tf}?aggregate=${aggregate}&limit=150`;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error(`OHLCV fetch failed: ${res.status}`);
      const data = await res.json();
      const ohlcvList: any[] = data.data.attributes.ohlcv_list || [];

      if (!ohlcvList.length) {
        setHistory([]);
        setVolumeHistory([]);
        return setIsLoading(false);
      };

      const formattedHistory: CandlestickData[] = ohlcvList
        .filter((d) => d[4] !== null)
        .map((d, i) => ({
          x: new Date(d[0] * 1000),
          y: [
            d[1],
            d[2],
            d[3],
            d[4] ?? (i > 0 ? ohlcvList[i - 1][4] : 0),
          ],
          volume: d[5] || 0,
        }));

      setHistory(formattedHistory);
      setVolumeHistory(formattedHistory.map((c) => c.volume || 0));

      const latestCandle = formattedHistory[formattedHistory.length - 1];
      
      if (activeAlert && latestCandle.y[3] >= activeAlert) {
        toast({
          title: "🚀 Price Alert!",
          description: `Xandeum reached $${activeAlert.toFixed(
            5
          )} (current $${latestCandle.y[3].toFixed(5)}).`,
          duration: 10000,
        });
        setActiveAlert(null);
        setAlertPrice("");
      }
    } catch (err) {
      console.error("OHLCV fetch error:", err);
      toast({
        variant: "destructive",
        title: "Fetch Error",
        description: "Could not fetch OHLCV data.",
      });
    } finally {
        setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentPrice();
    fetchOHLCV();
    
    const priceInterval = setInterval(fetchCurrentPrice, 30000); // 30 seconds for live price
    const ohlcvInterval = setInterval(fetchOHLCV, 60000); // 1 minute for chart data
    
    return () => {
      clearInterval(priceInterval);
      clearInterval(ohlcvInterval);
    }
  }, [timeframe]);
  
  useEffect(() => {
     if (price !== null && activeAlert !== null && price >= activeAlert) {
        toast({
          title: "🚀 Price Alert!",
          description: `Xandeum reached $${activeAlert.toFixed(5)} (current $${price.toFixed(5)}).`,
          duration: 10000,
        });
        setActiveAlert(null);
        setAlertPrice("");
     }
  }, [price, activeAlert, toast]);


  const handleSetAlert = () => {
    const value = parseFloat(alertPrice);
    if (!isNaN(value) && value > 0) {
      setActiveAlert(value);
      toast({
        title: "Alert Set",
        description: `You'll be notified when Xandeum reaches $${value.toFixed(
          5
        )}.`,
      });
    } else {
      toast({ variant: "destructive", title: "Invalid", description: "Enter a valid price." });
    }
  };
  
  const getXAxisFormat = (currentTf: TimeframeKey) => {
    switch (currentTf) {
      case "1m":
      case "5m":
      case "15m":
        return "HH:mm";
      case "1h":
        return "dd MMM HH:mm";
      default:
        return "dd MMM";
    }
  }

  const chartOptions: ApexCharts.ApexOptions = useMemo(() => ({
    chart: {
      id: "xandeum-candlestick",
      type: "candlestick",
      height: 350,
      animations: { enabled: true, easing: "linear", dynamicAnimation: { speed: 1000 } },
      toolbar: { show: true, tools: { zoom: true, reset: true, pan: true } },
      foreColor: 'hsl(var(--muted-foreground))',
    },
    xaxis: { 
      type: "datetime", 
      labels: { 
        datetimeUTC: false,
        format: getXAxisFormat(timeframe),
      } 
    },
    yaxis: { tooltip: { enabled: true }, labels: { formatter: (val) => `$${val.toFixed(5)}` } },
    tooltip: { theme: "dark", x: { format: "dd MMM HH:mm" } },
    plotOptions: {
      candlestick: { colors: { upward: 'hsl(var(--chart-2))', downward: 'hsl(var(--destructive))' } },
    },
    grid: { borderColor: 'hsl(var(--border))', strokeDashArray: 4 },
    dataLabels: { enabled: false },
  }), [timeframe]);

  const volumeOptions: ApexCharts.ApexOptions = useMemo(() => ({
    chart: { 
        id: "xandeum-volume", 
        height: 100, 
        type: "bar", 
        foreColor: 'hsl(var(--muted-foreground))',
        toolbar: { show: false },
    },
    xaxis: { 
        type: "datetime", 
        labels: { 
          datetimeUTC: false,
          format: getXAxisFormat(timeframe),
        },
        axisTicks: { show: false },
        axisBorder: { show: false },
    },
    yaxis: { labels: { formatter: (val) => val > 1000 ? `${(val/1000).toFixed(1)}K` : val.toFixed(0) } },
    tooltip: { theme: "dark", x: { format: "dd MMM HH:mm" }, y: { title: { formatter: () => 'Volume' } } },
    colors: ['hsl(var(--primary))'],
    grid: { show: false },
    plotOptions: {
        bar: {
            columnWidth: '80%',
            colors: {
                ranges: [{
                    from: 0,
                    to: Infinity,
                    color: 'hsl(var(--primary) / 0.5)'
                }]
            }
        }
    },
    dataLabels: { enabled: false },
  }), [timeframe]);

  const chartSeries = [{ data: history }];
  const volumeSeries = [{ data: history.map((c) => ({ x: c.x, y: c.volume })) }];

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="text-2xl font-bold">Xandeum Live Price</CardTitle>
            <CardDescription>
              Live OHLCV from Solana pools (GeckoTerminal)
            </CardDescription>
            <div className="mt-2 text-muted-foreground flex items-center gap-3">
              <span className="flex items-center gap-2 text-lg">Current Price: 
              {price === null ? <Skeleton className="h-6 w-24 inline-block"/> : <span className="font-bold text-primary">{`$${price?.toFixed(5)}`}</span>}
              </span>
              {change24h !== null && (
                <span className={`font-bold text-sm ${change24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  ({change24h >= 0 ? '+' : ''}{change24h.toFixed(2)}% 24h)
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Input
              type="number"
              step="0.00001"
              placeholder="0.0025"
              value={alertPrice}
              onChange={(e) => setAlertPrice(e.target.value)}
              className="w-32"
            />
            <Button onClick={handleSetAlert} disabled={!alertPrice}>Set Alert</Button>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          {(Object.keys(TIMEFRAMES) as Array<TimeframeKey>).map((tf) => (
            <Button
              key={tf}
              variant={timeframe === tf ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeframe(tf)}
            >
              {tf}
            </Button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        {isLoading && history.length === 0 ? (
          <Skeleton className="h-[450px] w-full"/>
        ) : history.length > 0 ? (
          <>
            <ApexCharts options={chartOptions} series={chartSeries} type="candlestick" height={350} />
            <ApexCharts options={volumeOptions} series={volumeSeries} type="bar" height={100} />
          </>
        ) : (
          <div className="h-[450px] flex items-center justify-center text-muted-foreground">
             No chart data available for this timeframe.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
