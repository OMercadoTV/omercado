# TV

Canal do YouTube: [@OMercadoTV](https://www.youtube.com/@OMercadoTV), id `UCbtfOP488HF3TZtYUhJSXIw`.

| Canal              | Estado em 14/12/2026                                                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1 O Mercado TV     | Live principal. O cron horário lê o Atom `feeds/videos.xml?channel_id=UCbtfOP488HF3TZtYUhJSXIw` e usa o vídeo cujo título indica ao vivo.                                                        |
| 2 Bitcoin ao Vivo  | `habilitado: false`. Sem URL. Não é botão. A TV mostra a linha "em breve".                                                                                                                       |
| 3 Petróleo ao Vivo | Casa o título com "petroleo" ou "brent". Hoje a única live do canal é "Petróleo (BRENT) AO VIVO 24/7", id `m7zcRfHuxyI`. Canais 1 e 3 apontam para o mesmo vídeo enquanto essa for a única live. |

O fallback `m7zcRfHuxyI` só entra se a detecção falhar. A tela marca "Último ID" e não trata isso como confirmação de que está no ar. Sem id nenhum, o estado é "Transmissão indisponível", com link para o canal.

Player: fachada com a thumbnail do YouTube, iframe oficial em `youtube-nocookie` quando o bloco entra na tela (ou no clique em Assistir). Autoplay mudo. Referrer `strict-origin-when-cross-origin`, sem `noreferrer` no iframe. Botões: abrir no YouTube, compartilhar, tela cheia, reconectar. O vídeo não é baixado nem guardado aqui.

A API de dados do YouTube não é chamada. O Atom não gasta cota.
