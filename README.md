Regina Ribas Doces Finos — Gerador de Orçamentos e Contratos
============================================================

Aplicação Web (Google Apps Script + HTML) para gerar PDFs de Orçamento e Contrato no Google Drive a partir de um formulário simples, com cálculo automático dos itens e total.

Visão Geral
 - Frontend: `index.html` (HtmlService) com formulário, cálculo linha‑a‑linha e total geral, feedback com SweetAlert2 e integração com Apps Script.
 - Backend: `code.gs` (Apps Script) com:
   - `processarDocumento(data)`: função chamada via `google.script.run` que gera PDF e salva no Drive.
   - `doPost(e)`: alternativa para uso como Web App REST (mantida para compatibilidade).
   - `createPDFOrcamento(data)` e `createPDFContrato(data)`: geram PDFs no Google Docs e retornam blob.
   - Inserção de logo no topo via URL (com fallback para texto) e personalização de tamanho.

Principais Recursos
 - Cálculo automático do total por item e total geral.
 - Geração de PDFs padronizados e salvos em pasta do Drive específica.
 - Modal de progresso com etapas e mensagens de sucesso/erro.
 - Máscaras simples de CPF e telefone no formulário.
 - Logo personalizado no topo dos PDFs (com tamanho fixo configurável).

Estrutura dos Arquivos
 - `index.html`: página única servida por `doGet()`.
 - `code.gs`: lógica de geração de PDFs, persistência no Drive e endpoints.

Como Executar (Apps Script)
 1. Crie um novo projeto Apps Script (script.google.com) ou anexe ao seu Drive.
 2. Crie dois arquivos no Editor do Apps Script:
    - `index.html`: cole o conteúdo do arquivo deste repositório.
    - `code.gs`: cole o conteúdo do arquivo deste repositório.
 3. Defina o ID da pasta do Drive no `code.gs`:
    - Procure por `const folderId = "..."` e substitua pelo ID da pasta onde os PDFs serão salvos.
 4. Implantação como web app (opcional):
    - Menu: Implantar → Implantar como aplicativo da web.
    - Defina quem pode acessar: “Qualquer pessoa com o link” (conforme sua necessidade).
    - Copie a URL se for usar a rota `doPost` via REST.
 5. Execução via interface do Apps Script (recomendada com HtmlService):
    - Acesse a URL do web app (HtmlService) servida por `doGet()` para abrir o `index.html`.

Integração Frontend ↔ Backend
 - O frontend chama:
   ```js
   google.script.run
     .withSuccessHandler(...)
     .withFailureHandler(...)
     .processarDocumento(data);
   ```
 - O backend processa e retorna metadados do arquivo (URL, nome, tamanho, ID, timestamp).

Logo no PDF
 - Função: `insertLogoOrFallback_(body)` (em `code.gs`).
 - Fonte padrão: link do Imgur com lógica para obter a imagem direta via `og:image`.
 - Tamanho atual (fixo): largura 159 px e altura 125 px
   - Ajuste em `insertLogoOrFallback_` alterando `targetW` e `targetH`.
   - Se desejar manter proporção (sem distorção), defina apenas `setWidth(...)` ou apenas `setHeight(...)`, ou implemente escala proporcional.
 - Dica: Para melhor nitidez/estabilidade, prefira usar um arquivo do Google Drive (via `DriveApp.getFileById(fileId).getBlob()`).

Ajutes Comuns
 - Pasta do Drive sem permissão: confirme que a conta que executa o script tem acesso de escrita à pasta com o `folderId` configurado.
 - Erros de rede (UrlFetchApp): o Apps Script pode solicitar autorização na primeira execução.
 - Valores com vírgula: o frontend normaliza entradas com vírgula para ponto para evitar erros de cálculo.

Como Publicar Atualizações
 1. Edite os arquivos conforme necessário.
 2. Copie o conteúdo para o Editor do Apps Script (substitua `index.html` e `code.gs`).
 3. Implante novamente o Web App se necessário.

Scripts/Endpoints principais (code.gs)
 - `doGet()`: serve `index.html` com HtmlService (IFRAME).
 - `processarDocumento(data)`: fluxo principal chamado pelo `google.script.run` (retorna objeto JSON).
 - `doPost(e)`: alternativa para receber `POST` REST (retorna `ContentService` JSON).
 - `createPDFOrcamento(data)` e `createPDFContrato(data)`: montagem dos documentos em Google Docs e conversão para PDF.

Segurança
 - O `folderId` é público no script; avalie usar `PropertiesService` para armazená-lo se necessário.
 - Ao publicar como Web App aberto, considere as implicações de exposição; mantenha o uso interno ou adicione validações.

Licença
Sem licença explícita. Uso interno do projeto.

