---

title: "Ataques com IA atingem Nasa e dezenas de órgãos dos EUA"
description: "Invasores usaram uma falha no IIS, da Microsoft, para chegar à Nasa e a cerca de 80 órgãos dos EUA. Empresas de segurança falam em mais de 300 vítimas."
author: sara-oliveira
pubDate: 2026-12-14T18:25:00-03:00
updatedDate: 2026-12-14T20:00:00-03:00
section: tecnologia
image: /images/materias/2026-12-14/ataques-ia-nasa-falha-iis.webp
imageAlt: "Sala de servidores escura com luzes vermelhas de alerta"
imageCredit: "Imagem ilustrativa gerada por IA"
draft: false
---

Hackers que usam ferramentas de inteligência artificial invadiram sistemas da Nasa, do Departamento de Energia e do Escritório de Patentes dos Estados Unidos. Dados analisados pela Reuters mostram cerca de 80 vítimas entre órgãos federais, estaduais e locais. O texto da agência foi publicado nesta segunda-feira (14) pelo g1.

Os invasores entraram por uma falha recente no Internet Information Services (IIS), programa da Microsoft que hospeda sites e serviços online. A Reuters não conseguiu medir de imediato a gravidade das invasões. O Escritório de Patentes disse ter detectado uma "intrusão deliberada" na quinta-feira (10), com impacto "muito limitado" e sem sinal de dados confidenciais comprometidos. A Nasa respondeu que, em geral, não comenta relatos específicos sobre falhas de segurança.

## Como a descoberta aconteceu

Segundo a Reuters, as empresas de segurança SOCRadar, Hudson Rock e Infrawatch identificaram as invasões nos últimos dias porque os dois hackers responsáveis deixaram seus dados expostos na internet por acidente. Nos registros analisados pela agência, os invasores indicam ter roubado credenciais de acesso e arquivos de caixas de e-mail da Nasa.

Hudson Rock e SOCRadar estimam que o número de vítimas possíveis dos dois hackers passe de 300. Alon Gal, cofundador da Hudson Rock, disse à Reuters que a falha é tão fácil de explorar que parece "quase feita sob medida para exploração em massa".

## A falha e os números da SOCRadar

A brecha é conhecida como NemesIIS e está registrada como CVE-2026-142748. A Sophos a classifica com nota 9,8 de 10 e diz que ela permite executar código em um servidor IIS sem login, com uma única requisição. A Microsoft publicou a correção em 8 de dezembro. Um dia depois, a agência americana de segurança cibernética (CISA) incluiu a falha na lista de vulnerabilidades já exploradas, segundo a SOCRadar e a Sophos.

A SOCRadar achou o servidor de um dos invasores com o registro do trabalho dele. Na primeira análise, eram 83 servidores invadidos em 65 organizações. Em 12 de dezembro, a empresa atualizou a conta para 150 acessos escondidos (webshells) em 92 servidores de 78 organizações, com controle total do sistema em 38 deles. A SOCRadar ressalva que os números vêm dos arquivos do próprio invasor e não foram confirmados por fonte independente.

## A IA e a velocidade dos ataques

"A IA está permitindo que os invasores ajam até 100 vezes mais rápido do que antes", disse à Reuters Huzeyfe Onal, diretor executivo da SOCRadar, empresa americana de segurança digital. Para ele, o uso de IA somado ao grande número de sistemas com IIS torna a escala e a velocidade da exploração "sem precedentes".

## O que isso significa para você

Para o usuário comum, o risco direto é baixo, porque os alvos são servidores de empresas e governos. Dados pessoais guardados nesses sistemas, porém, podem vazar. Se alguém ligar ou mandar mensagem citando informações suas e pedindo pagamento ou senha, desconfie.

Empresas brasileiras que usam IIS com ASP.NET devem instalar a atualização do .NET Framework e reiniciar o servidor, segundo a Sophos. A empresa também recomenda trocar as chaves de máquina do ASP.NET nos servidores que ficaram expostos antes da correção, porque a atualização não muda essas chaves. Windows Server 2012 e 2012 R2 não receberam a correção, de acordo com a Sophos. Leia também sobre o [processo do Cade contra a Meta por regras de IA no WhatsApp](/tecnologia/cade-meta-whatsapp-ia) e outras notícias da editoria [Tecnologia](/tecnologia).

---

Com informações de [g1 (texto da Reuters)](https://g1.globo.com/tecnologia/noticia/2026/12/14/onda-de-ataques-com-ia-atinge-nasa-e-outros-orgaos-dos-eua.ghtml), [SOCRadar](https://socradar.io/blog/us-government-exploitation-nemesiis-cve-2026-142748/) e [Sophos](https://www.sophos.com/en-us/security-advisories/sophos-sa-20261210-nemesiis).
