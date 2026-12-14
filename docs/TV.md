# TV

Canal do YouTube: [@OMercadoTV](https://www.youtube.com/@OMercadoTV), id `UCbtfOP488HF3TZtYUhJSXIw`.

| Canal              | Estado em 14/12/2026                                                                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Petróleo ao Vivo | Único canal ativo. Aberto na home e na página de TV. Casa o título com "petroleo" ou "brent". A live atual é "Petróleo (BRENT) AO VIVO 24/7", id `m7zcRfHuxyI`.                               |
| 2 O Mercado TV     | Visível, com selo Em breve. Botão desabilitado, sem vídeo e sem link.                                                                                                                        |
| 3 Bitcoin ao Vivo  | Visível, com selo Em breve. Botão desabilitado, sem vídeo e sem link.                                                                                                                        |

O fallback `m7zcRfHuxyI` só entra se a detecção falhar. A tela marca "Último vídeo" e não trata isso como confirmação de que está no ar. Sem id nenhum, o estado é "Transmissão indisponível", com link para o canal.

Player: fachada com a thumbnail do YouTube, iframe oficial em `youtube-nocookie` quando o bloco entra na tela (ou no clique em Assistir). Autoplay mudo. Referrer `strict-origin-when-cross-origin`, sem `noreferrer` no iframe. Botões: abrir no YouTube, compartilhar, tela cheia, reconectar. O vídeo não é baixado nem guardado aqui.

A API de dados do YouTube não é chamada. O Atom não gasta cota.
