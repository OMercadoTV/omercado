# Mercados

| Ativo                                            | Origem na v1                                 | Observação                                                                                            |
| ------------------------------------------------ | -------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| BTC, ETH, SOL                                    | Binance `data-api.binance.vision` ticker 24h | Preço e variação de 24h. Termo comercial da Binance não foi lido até o fim na pesquisa de 14/12/2026. |
| Dólar, euro                                      | AwesomeAPI                                   | Nesta coleta a API respondeu HTTP 429. A reserva entrou no lugar.                                     |
| Dólar, euro (reserva)                            | PTAX de fechamento do BCB                    | Estado `fechamento`. Não é o câmbio de balcão. Variação contra o fechamento anterior encontrado.      |
| Ibovespa, S&P 500, Nasdaq, Dow, Brent, WTI, ouro | Widget TradingView                           | Sem número nosso. A marca do widget fica visível.                                                     |

Estado de cada cotação: `ok`, `atrasado`, `fechamento` ou `indisponivel`. Número que não veio da fonte não é preenchido. Se a coleta nova falha e existe valor anterior, a tela mostra esse valor com aviso de atraso.

Selic meta: SGS série 432, com intervalo de datas (não `ultimos/1`, que na pesquisa devolveu data futura). Medo e ganância: `api.alternative.me/fng/`, com a frase "Fonte: alternative.me" ao lado do número. O uso comercial desse índice é permitido com essa atribuição.

Yahoo Finance, CoinGecko Demo e FRED não entram. CoinGecko Demo não tem licença comercial confirmada. FRED pede chave e as séries de índice têm copyright de terceiro. Yahoo é endpoint sem contrato.

Pendência antes de vender anúncio em volta desses blocos: perguntar à TradingView se o widget pode ficar num site com publicidade, e reler o termo da Binance. Está em `docs/PROJECT_STATUS.md`.
