export type OrigemMercado = "binance" | "awesomeapi" | "ptax" | "tradingview";

export interface Instrumento {
  id: string;
  nome: string;
  simbolo: string;
  grupo: "cripto" | "cambio" | "indice" | "commodity";
  origem: OrigemMercado;
  /** Par Binance, par AwesomeAPI ou símbolo TradingView. */
  codigo: string;
  moeda: string;
  decimais: number;
  tvSymbol?: string;
}

export const binanceTickerUrl =
  "https://data-api.binance.vision/api/v3/ticker/24hr?symbols=%5B%22BTCUSDT%22,%22ETHUSDT%22,%22SOLUSDT%22%5D";

export const awesomeUrl =
  "https://economia.awesomeapi.com.br/last/USD-BRL,EUR-BRL,GBP-BRL";

export const coinGeckoUrl =
  "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true";

export const instrumentos: Instrumento[] = [
  {
    id: "btc",
    nome: "Bitcoin",
    simbolo: "BTC",
    grupo: "cripto",
    origem: "binance",
    codigo: "BTCUSDT",
    moeda: "USD",
    decimais: 2,
  },
  {
    id: "eth",
    nome: "Ethereum",
    simbolo: "ETH",
    grupo: "cripto",
    origem: "binance",
    codigo: "ETHUSDT",
    moeda: "USD",
    decimais: 2,
  },
  {
    id: "sol",
    nome: "Solana",
    simbolo: "SOL",
    grupo: "cripto",
    origem: "binance",
    codigo: "SOLUSDT",
    moeda: "USD",
    decimais: 2,
  },
  {
    id: "usd",
    nome: "Dólar",
    simbolo: "USD/BRL",
    grupo: "cambio",
    origem: "awesomeapi",
    codigo: "USD-BRL",
    moeda: "BRL",
    decimais: 4,
  },
  {
    id: "eur",
    nome: "Euro",
    simbolo: "EUR/BRL",
    grupo: "cambio",
    origem: "awesomeapi",
    codigo: "EUR-BRL",
    moeda: "BRL",
    decimais: 4,
  },
  {
    id: "gbp",
    nome: "Libra",
    simbolo: "GBP/BRL",
    grupo: "cambio",
    origem: "awesomeapi",
    codigo: "GBP-BRL",
    moeda: "BRL",
    decimais: 4,
  },
  {
    id: "ibov",
    nome: "Ibovespa",
    simbolo: "IBOV",
    grupo: "indice",
    origem: "tradingview",
    codigo: "BMFBOVESPA:IBOV",
    moeda: "BRL",
    decimais: 0,
    tvSymbol: "BMFBOVESPA:IBOV",
  },
  {
    id: "spx",
    nome: "S&P 500",
    simbolo: "S&P 500",
    grupo: "indice",
    origem: "tradingview",
    codigo: "SP:SPX",
    moeda: "USD",
    decimais: 2,
    tvSymbol: "SP:SPX",
  },
  {
    id: "nasdaq",
    nome: "Nasdaq",
    simbolo: "Nasdaq",
    grupo: "indice",
    origem: "tradingview",
    codigo: "NASDAQ:IXIC",
    moeda: "USD",
    decimais: 2,
    tvSymbol: "NASDAQ:IXIC",
  },
  {
    id: "dji",
    nome: "Dow Jones",
    simbolo: "Dow Jones",
    grupo: "indice",
    origem: "tradingview",
    codigo: "DJ:DJI",
    moeda: "USD",
    decimais: 2,
    tvSymbol: "DJ:DJI",
  },
  {
    id: "brent",
    nome: "Brent",
    simbolo: "Brent",
    grupo: "commodity",
    origem: "tradingview",
    codigo: "TVC:UKOIL",
    moeda: "USD",
    decimais: 2,
    tvSymbol: "TVC:UKOIL",
  },
  {
    id: "wti",
    nome: "WTI",
    simbolo: "WTI",
    grupo: "commodity",
    origem: "tradingview",
    codigo: "TVC:USOIL",
    moeda: "USD",
    decimais: 2,
    tvSymbol: "TVC:USOIL",
  },
  {
    id: "ouro",
    nome: "Ouro",
    simbolo: "Ouro",
    grupo: "commodity",
    origem: "tradingview",
    codigo: "TVC:GOLD",
    moeda: "USD",
    decimais: 2,
    tvSymbol: "TVC:GOLD",
  },
];

export function instrumentosProprios(): Instrumento[] {
  return instrumentos.filter(
    (item) => item.origem === "binance" || item.origem === "awesomeapi",
  );
}

export function instrumentosTradingView(): Instrumento[] {
  return instrumentos.filter((item) => item.origem === "tradingview");
}

/** Ibovespa e S&P 500 na faixa do topo. O preço vem de um gráfico público, sem chave. */
export function indicesDaFaixa(): Instrumento[] {
  const yahoo: Record<string, string> = { ibov: "^BVSP", spx: "^GSPC" };
  return instrumentos
    .filter((item) => item.id === "ibov" || item.id === "spx")
    .map((item) => ({ ...item, codigo: yahoo[item.id] ?? item.codigo }));
}

export function yahooChartUrl(simbolo: string): string {
  return `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(simbolo)}?interval=1d&range=5d`;
}
