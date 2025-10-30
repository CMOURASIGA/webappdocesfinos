// ========== CODE.GS - ARQUIVO BACKEND ==========

function doPost(e) {
    try {
        Logger.log("=== INÍCIO DO PROCESSO ===");
        Logger.log("Timestamp: " + new Date());
        
        // Validação de dados recebidos
        if (!e || !e.postData || !e.postData.contents) {
            Logger.log("ERRO: Nenhum dado recebido no POST");
            throw new Error("Nenhum dado foi recebido. Por favor, tente novamente.");
        }

        const data = JSON.parse(e.postData.contents);
        Logger.log("✓ Dados recebidos com sucesso");
        Logger.log("Cliente: " + data.nomeCliente);
        Logger.log("Tipo de documento: " + data.tipoDocumento);

        // Validação da pasta do Drive
        const folderId = "1ZFcmpoGqlZxIbJGLYLIPAaqlhewQtvGn";
        Logger.log("Tentando acessar pasta com ID: " + folderId);
        
        let folder;
        try {
            folder = DriveApp.getFolderById(folderId);
            Logger.log("✓ Pasta encontrada: " + folder.getName());
        } catch (err) {
            Logger.log("ERRO ao acessar pasta: " + err.message);
            throw new Error("Não foi possível acessar a pasta de destino. Verifique as permissões.");
        }

        let response = {
            success: true,
            timestamp: new Date().toISOString()
        };

        // Processamento do documento
        if (data.tipoDocumento === "orcamento") {
            Logger.log("--- Iniciando geração de ORÇAMENTO ---");
            
            const fileNameOrcamento = `Orçamento_${data.nomeCliente}_${new Date().getTime()}.pdf`;
            Logger.log("Nome do arquivo: " + fileNameOrcamento);
            
            Logger.log("Criando PDF...");
            const pdfBlobOrcamento = createPDFOrcamento(data);
            Logger.log("✓ PDF criado com sucesso");
            
            Logger.log("Salvando na pasta...");
            const fileOrcamento = folder.createFile(pdfBlobOrcamento).setName(fileNameOrcamento);
            Logger.log("✓ Arquivo salvo com sucesso");
            Logger.log("ID do arquivo: " + fileOrcamento.getId());
            
            response.fileUrlOrcamento = fileOrcamento.getUrl();
            response.fileId = fileOrcamento.getId();
            response.fileName = fileNameOrcamento;
            response.fileSize = fileOrcamento.getSize();
            
        } else if (data.tipoDocumento === "contrato") {
            Logger.log("--- Iniciando geração de CONTRATO ---");
            
            const fileNameContrato = `Contrato_${data.nomeCliente}_${new Date().getTime()}.pdf`;
            Logger.log("Nome do arquivo: " + fileNameContrato);
            
            Logger.log("Criando PDF...");
            const pdfBlobContrato = createPDFContrato(data);
            Logger.log("✓ PDF criado com sucesso");
            
            Logger.log("Salvando na pasta...");
            const fileContrato = folder.createFile(pdfBlobContrato).setName(fileNameContrato);
            Logger.log("✓ Arquivo salvo com sucesso");
            Logger.log("ID do arquivo: " + fileContrato.getId());
            
            response.fileUrlContrato = fileContrato.getUrl();
            response.fileId = fileContrato.getId();
            response.fileName = fileNameContrato;
            response.fileSize = fileContrato.getSize();
        } else {
            throw new Error("Tipo de documento inválido: " + data.tipoDocumento);
        }

        Logger.log("=== PROCESSO CONCLUÍDO COM SUCESSO ===");
        
        return ContentService.createTextOutput(
            JSON.stringify(response)
        ).setMimeType(ContentService.MimeType.JSON);

    } catch (error) {
        Logger.log("❌ ERRO CRÍTICO: " + error.message);
        Logger.log("Stack trace: " + error.stack);
        
        return ContentService.createTextOutput(
            JSON.stringify({ 
                success: false, 
                error: error.message,
                timestamp: new Date().toISOString()
            })
        ).setMimeType(ContentService.MimeType.JSON);
    }
}

// Função chamada diretamente pelo frontend (google.script.run)
function processarDocumento(data) {
  try {
    if (!data) {
      throw new Error('Nenhum dado foi recebido.');
    }

    const folderId = "1ZFcmpoGqlZxIbJGLYLIPAaqlhewQtvGn";
    let folder = DriveApp.getFolderById(folderId);

    let response = {
      success: true,
      timestamp: new Date().toISOString()
    };

    if (data.tipoDocumento === "orcamento") {
      const fileNameOrcamento = `Orçamento_${data.nomeCliente}_${new Date().getTime()}.pdf`;
      const pdfBlobOrcamento = createPDFOrcamento(data);
      const fileOrcamento = folder.createFile(pdfBlobOrcamento).setName(fileNameOrcamento);
      response.fileUrlOrcamento = fileOrcamento.getUrl();
      response.fileId = fileOrcamento.getId();
      response.fileName = fileNameOrcamento;
      response.fileSize = fileOrcamento.getSize();
    } else if (data.tipoDocumento === "contrato") {
      const fileNameContrato = `Contrato_${data.nomeCliente}_${new Date().getTime()}.pdf`;
      const pdfBlobContrato = createPDFContrato(data);
      const fileContrato = folder.createFile(pdfBlobContrato).setName(fileNameContrato);
      response.fileUrlContrato = fileContrato.getUrl();
      response.fileId = fileContrato.getId();
      response.fileName = fileNameContrato;
      response.fileSize = fileContrato.getSize();
    } else {
      throw new Error("Tipo de documento inválido: " + data.tipoDocumento);
    }

    return response;
  } catch (error) {
    return {
      success: false,
      error: error && error.message ? error.message : String(error),
      timestamp: new Date().toISOString()
    };
  }
}

// Tenta inserir o logo pelo URL no topo do documento. Retorna true em sucesso.
function insertLogoOrFallback_(body) {
  try {
    var url = "https://imgur.com/HnA5zoC"; // página do Imgur enviada
    var targetW = 159; // largura exata solicitada
    var targetH = 125; // altura exata solicitada

    // Se for um link padrão do Imgur (sem extensão), tenta compor links diretos primeiro
    var m = url.match(/^https?:\/\/(?:www\.)?imgur\.com\/([A-Za-z0-9]+)$/);
    var tried = [];
    if (m && m[1]) {
      var id = m[1];
      var directCandidates = [
        'https://i.imgur.com/' + id + '.png',
        'https://i.imgur.com/' + id + '.jpg',
        'https://i.imgur.com/' + id + '.jpeg',
        'https://i.imgur.com/' + id + '.webp'
      ];
      for (var i = 0; i < directCandidates.length; i++) {
        try {
          var respDirect = UrlFetchApp.fetch(directCandidates[i], { followRedirects: true, muteHttpExceptions: true });
          var blobDirect = respDirect.getBlob();
          if ((blobDirect.getContentType() || '').indexOf('image/') === 0 && blobDirect.getBytes().length > 0) {
            var p0 = body.appendParagraph('');
            p0.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
            var img0 = p0.appendInlineImage(blobDirect);
            img0.setWidth(targetW).setHeight(targetH);
            return true;
          }
        } catch (e0) {
          tried.push(directCandidates[i] + ' -> ' + e0);
        }
      }
    }

    // Fallback: busca a URL informada e tenta usar og:image
    var resp = UrlFetchApp.fetch(url, { followRedirects: true, muteHttpExceptions: true });
    var blob = resp.getBlob();
    var type = blob.getContentType() || '';
    if (type.indexOf('image/') === 0) {
      var p = body.appendParagraph('');
      p.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
      var img = p.appendInlineImage(blob);
      img.setWidth(targetW).setHeight(targetH);
      return true;
    }
    if (type.indexOf('text/html') === 0) {
      var html = resp.getContentText();
      var match = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["'][^>]*>/i);
      if (match && match[1]) {
        var directImgUrl = match[1];
        try {
          var imgResp = UrlFetchApp.fetch(directImgUrl, { followRedirects: true, muteHttpExceptions: true });
          var imgBlob = imgResp.getBlob();
          if ((imgBlob.getContentType() || '').indexOf('image/') === 0 && imgBlob.getBytes().length > 0) {
            var p2 = body.appendParagraph('');
            p2.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
            var img2 = p2.appendInlineImage(imgBlob);
            img2.setWidth(targetW).setHeight(targetH);
            return true;
          }
        } catch (ee) {
          Logger.log('Falha og:image: ' + ee);
        }
      }
    }
    Logger.log('URL do logo não retornou imagem utilizável. Content-Type: ' + type + ' | Tentativas: ' + tried.join(' | '));
    return false;
  } catch (e) {
    Logger.log('Falha ao buscar/ inserir logo: ' + e);
    return false;
  }
}
function createPDFOrcamento(data) {
    Logger.log("  → Criando documento temporário no Google Docs...");
    const doc = DocumentApp.create("OrcamentoTemp_" + new Date().getTime());
    const body = doc.getBody();
    
    // Configurações de margem
    body.setMarginTop(50);
    body.setMarginBottom(50);
    body.setMarginLeft(60);
    body.setMarginRight(60);
    
    Logger.log("  → Adicionando cabeçalho...");
    // CABEÇALHO COM LOGO
    if (!insertLogoOrFallback_(body)) {
        const logo = body.appendParagraph("Regina Ribas");
    logo.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    logo.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(28)
        .setBold(true)
        .setForegroundColor('#8B4513');
    }
    
    const subtitulo = body.appendParagraph("DOCES FINOS");
    subtitulo.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    subtitulo.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(11)
        .setBold(true)
        .setForegroundColor('#A0522D');
    
    // Linha decorativa
    const linha1 = body.appendParagraph("═══════════════════════════════════════");
    linha1.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    linha1.editAsText()
        .setForegroundColor('#D4AF37')
        .setFontSize(10);
    
    body.appendParagraph(" ");
    
    Logger.log("  → Adicionando título...");
    // TÍTULO DO DOCUMENTO
    const titulo = body.appendParagraph("ORÇAMENTO");
    titulo.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    titulo.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(20)
        .setBold(true)
        .setForegroundColor('#2F4F4F');
    
    body.appendParagraph(" ");
    
    // MENSAGEM DE AGRADECIMENTO
    const mensagem = body.appendParagraph("Obrigado por escolher nossos serviços de doces finos.\nSegue abaixo o orçamento detalhado para seu evento especial.");
    mensagem.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    mensagem.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(10)
        .setItalic(true)
        .setForegroundColor('#696969');
    mensagem.setLineSpacing(1.5);
    
    body.appendParagraph(" ");
    
    Logger.log("  → Adicionando informações do cliente...");
    // BOX DE INFORMAÇÕES DO CLIENTE
    const boxCliente = body.appendTable();
    const clienteRow = boxCliente.appendTableRow();
    const clienteCell = clienteRow.appendTableCell();
    clienteCell.setBackgroundColor('#F5F5DC');
    clienteCell.setPaddingTop(15);
    clienteCell.setPaddingBottom(15);
    clienteCell.setPaddingLeft(20);
    clienteCell.setPaddingRight(20);
    
    const clienteInfo = clienteCell.appendParagraph("DADOS DO CLIENTE");
    clienteInfo.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(11)
        .setBold(true)
        .setForegroundColor('#8B4513');
    
    clienteCell.appendParagraph(" ");
    
    const infoCliente = [
        `Cliente: ${data.nomeCliente || "N/A"}`,
        `Evento: ${data.evento || "N/A"}`,
        `Data: ${data.dataEvento ? Utilities.formatDate(new Date(data.dataEvento + "T12:00:00"), 'America/Sao_Paulo', 'dd/MM/yyyy') : "N/A"}`,
        `Local: ${data.localEvento || "N/A"}`,
        `Telefone: ${data.telefone || "N/A"}`
    ];
    
    infoCliente.forEach(info => {
        const p = clienteCell.appendParagraph(info);
        p.editAsText()
            .setFontFamily('Georgia')
            .setFontSize(10)
            .setForegroundColor('#2F4F4F');
        p.setLineSpacing(1.3);
    });
    
    body.appendParagraph(" ");
    body.appendParagraph(" ");
    
    Logger.log("  → Criando tabela de produtos...");
    // TÍTULO DA TABELA DE PRODUTOS
    const tituloProdutos = body.appendParagraph("PRODUTOS E VALORES");
    tituloProdutos.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
    tituloProdutos.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(12)
        .setBold(true)
        .setForegroundColor('#8B4513');
    
    body.appendParagraph(" ");
    
    // TABELA DE PRODUTOS
    const table = body.appendTable();
    table.setBorderWidth(1);
    table.setBorderColor('#CCCCCC');
    
    // Cabeçalho da tabela
    const headerRow = table.appendTableRow();
    headerRow.setMinimumHeight(35);
    const headers = ["PRODUTO", "QTD.", "VALOR UNIT.", "TOTAL"];
    const headerWidths = [250, 60, 90, 90];
    
    headers.forEach((text, index) => {
        const cell = headerRow.appendTableCell(text);
        cell.setWidth(headerWidths[index]);
        cell.setBackgroundColor('#8B4513');
        cell.setPaddingTop(10);
        cell.setPaddingBottom(10);
        cell.setPaddingLeft(10);
        cell.setPaddingRight(10);
        cell.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
        
        const p = cell.getChild(0).asParagraph();
        p.setAlignment(index === 0 ? DocumentApp.HorizontalAlignment.LEFT : DocumentApp.HorizontalAlignment.CENTER);
        p.editAsText()
            .setFontFamily('Georgia')
            .setFontSize(10)
            .setBold(true)
            .setForegroundColor('#FFFFFF');
    });
    
    // Linhas de produtos
    let totalGeral = 0;
    Logger.log("  → Adicionando " + (data.itens ? data.itens.length : 0) + " itens...");
    (data.itens || []).forEach((item, index) => {
        const row = table.appendTableRow();
        row.setMinimumHeight(30);
        const bgColor = index % 2 === 0 ? '#FFFFFF' : '#FAF9F6';
        
        const cellProduto = row.appendTableCell(item.produto || "N/A");
        cellProduto.setBackgroundColor(bgColor);
        cellProduto.setPaddingTop(8);
        cellProduto.setPaddingBottom(8);
        cellProduto.setPaddingLeft(10);
        cellProduto.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
        cellProduto.getChild(0).asParagraph().editAsText()
            .setFontFamily('Georgia')
            .setFontSize(9)
            .setForegroundColor('#2F4F4F');
        
        const cellQtd = row.appendTableCell(item.quantidade ? item.quantidade.toString() : "0");
        cellQtd.setBackgroundColor(bgColor);
        cellQtd.setPaddingTop(8);
        cellQtd.setPaddingBottom(8);
        cellQtd.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
        cellQtd.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.CENTER);
        cellQtd.getChild(0).asParagraph().editAsText()
            .setFontFamily('Georgia')
            .setFontSize(9)
            .setForegroundColor('#2F4F4F');
        
        const cellValorUnit = row.appendTableCell(`R$ ${parseFloat(item.valorUnitario || 0).toFixed(2)}`);
        cellValorUnit.setBackgroundColor(bgColor);
        cellValorUnit.setPaddingTop(8);
        cellValorUnit.setPaddingBottom(8);
        cellValorUnit.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
        cellValorUnit.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.CENTER);
        cellValorUnit.getChild(0).asParagraph().editAsText()
            .setFontFamily('Georgia')
            .setFontSize(9)
            .setForegroundColor('#2F4F4F');
        
        const cellTotal = row.appendTableCell(`R$ ${parseFloat(item.totalItem || 0).toFixed(2)}`);
        cellTotal.setBackgroundColor(bgColor);
        cellTotal.setPaddingTop(8);
        cellTotal.setPaddingBottom(8);
        cellTotal.setPaddingRight(10);
        cellTotal.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
        cellTotal.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
        cellTotal.getChild(0).asParagraph().editAsText()
            .setFontFamily('Georgia')
            .setFontSize(9)
            .setForegroundColor('#2F4F4F');
        
        totalGeral += parseFloat(item.totalItem || 0);
    });
    
    Logger.log("  → Total calculado: R$ " + totalGeral.toFixed(2));
    
    // Linha de total
    const totalRow = table.appendTableRow();
    totalRow.setMinimumHeight(40);
    
    const cellTotalLabel = totalRow.appendTableCell("VALOR TOTAL");
    cellTotalLabel.setBackgroundColor('#D4AF37');
    cellTotalLabel.setPaddingTop(12);
    cellTotalLabel.setPaddingBottom(12);
    cellTotalLabel.setPaddingLeft(10);
    cellTotalLabel.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
    cellTotalLabel.getChild(0).asParagraph().editAsText()
        .setFontFamily('Georgia')
        .setFontSize(11)
        .setBold(true)
        .setForegroundColor('#2F4F4F');
    
    totalRow.appendTableCell("").setBackgroundColor('#D4AF37');
    totalRow.appendTableCell("").setBackgroundColor('#D4AF37');
    
    const cellTotalValor = totalRow.appendTableCell(`R$ ${totalGeral.toFixed(2)}`);
    cellTotalValor.setBackgroundColor('#D4AF37');
    cellTotalValor.setPaddingTop(12);
    cellTotalValor.setPaddingBottom(12);
    cellTotalValor.setPaddingRight(10);
    cellTotalValor.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
    cellTotalValor.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
    cellTotalValor.getChild(0).asParagraph().editAsText()
        .setFontFamily('Georgia')
        .setFontSize(12)
        .setBold(true)
        .setForegroundColor('#2F4F4F');
    
    body.appendParagraph(" ");
    body.appendParagraph(" ");
    
    Logger.log("  → Adicionando rodapé...");
    // RODAPÉ
    const rodape = body.appendParagraph("Regina Ribas Doces Finos\nRua Madre Mary Marceline 175, Itaipu, Niterói - RJ\nContato: (21) 96648-6222");
    rodape.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    rodape.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(8)
        .setForegroundColor('#696969');
    rodape.setLineSpacing(1.4);
    
    Logger.log("  → Salvando e convertendo para PDF...");
    doc.saveAndClose();
    const pdfBlob = doc.getAs(MimeType.PDF);
    
    Logger.log("  → Excluindo documento temporário...");
    DriveApp.getFileById(doc.getId()).setTrashed(true);
    
    Logger.log("  → PDF do orçamento criado com sucesso!");
    return pdfBlob;
}

function createPDFContrato(data) {
    Logger.log("  → Criando documento temporário no Google Docs...");
    const doc = DocumentApp.create("ContratoTemp_" + new Date().getTime());
    const body = doc.getBody();
    
    // Configurações de margem
    body.setMarginTop(50);
    body.setMarginBottom(50);
    body.setMarginLeft(60);
    body.setMarginRight(60);
    
    Logger.log("  → Adicionando cabeçalho...");
    // CABEÇALHO COM LOGO
    if (!insertLogoOrFallback_(body)) {
        const logo = body.appendParagraph("Regina Ribas");
    logo.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    logo.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(28)
        .setBold(true)
        .setForegroundColor('#8B4513');
    }
    
    const subtitulo = body.appendParagraph("DOCES FINOS");
    subtitulo.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    subtitulo.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(11)
        .setBold(true)
        .setForegroundColor('#A0522D');
    
    // Linha decorativa
    const linha1 = body.appendParagraph("═══════════════════════════════════════");
    linha1.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    linha1.editAsText()
        .setForegroundColor('#D4AF37')
        .setFontSize(10);
    
    body.appendParagraph(" ");
    
    Logger.log("  → Adicionando título...");
    // TÍTULO DO DOCUMENTO
    const titulo = body.appendParagraph("CONTRATO DE PRESTAÇÃO DE SERVIÇOS");
    titulo.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    titulo.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(16)
        .setBold(true)
        .setForegroundColor('#2F4F4F');
    
    body.appendParagraph(" ");
    
    Logger.log("  → Adicionando dados das partes...");
    // SEÇÃO CONTRATANTE
    const tituloContratante = body.appendParagraph("CONTRATANTE");
    tituloContratante.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
    tituloContratante.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(11)
        .setBold(true)
        .setForegroundColor('#8B4513');
    
    const infoContratante = [
        `Nome: ${data.nomeCliente || "N/A"}`,
        `CPF: ${data.cpfCliente || "N/A"}`,
        `Endereço: ${data.localEvento || "N/A"}`,
        `Telefone: ${data.telefone || "N/A"}`
    ];
    
    infoContratante.forEach(info => {
        const p = body.appendParagraph(info);
        p.editAsText()
            .setFontFamily('Georgia')
            .setFontSize(10)
            .setForegroundColor('#2F4F4F');
    });
    
    body.appendParagraph(" ");
    
    // SEÇÃO CONTRATADA
    const tituloContratada = body.appendParagraph("CONTRATADA");
    tituloContratada.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
    tituloContratada.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(11)
        .setBold(true)
        .setForegroundColor('#8B4513');
    
    const infoContratada = [
        "Nome: Regina Ribas",
        "CPF: 515.433.547-34",
        "Endereço: Rua Madre Mary Marceline 175, Itaipu, Niterói - RJ"
    ];
    
    infoContratada.forEach(info => {
        const p = body.appendParagraph(info);
        p.editAsText()
            .setFontFamily('Georgia')
            .setFontSize(10)
            .setForegroundColor('#2F4F4F');
    });
    
    body.appendParagraph(" ");
    
    // TEXTO DO CONTRATO
    const textoContrato = body.appendParagraph("Por este instrumento, as partes têm entre si, justo e contratado o que segue. A CONTRATADA é ajustada para realizar os serviços e produtos a seguir discriminados com seus respectivos valores, a serem pagos à contratada mediante emissão de recibo.");
    textoContrato.setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY);
    textoContrato.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(10)
        .setForegroundColor('#2F4F4F');
    textoContrato.setLineSpacing(1.5);
    
    body.appendParagraph(" ");
    
    // DETALHES DO EVENTO
    const tituloEvento = body.appendParagraph("DETALHES DO EVENTO");
    tituloEvento.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    tituloEvento.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(12)
        .setBold(true)
        .setForegroundColor('#8B4513');
    
    const detalhesEvento = [
        `Data da Cerimônia: ${data.dataEvento ? Utilities.formatDate(new Date(data.dataEvento + "T12:00:00"), 'America/Sao_Paulo', 'dd/MM/yyyy') : "N/A"}`,
        `Local: ${data.localEvento || "N/A"}`
    ];
    
    detalhesEvento.forEach(info => {
        const p = body.appendParagraph(info);
        p.editAsText()
            .setFontFamily('Georgia')
            .setFontSize(10)
            .setForegroundColor('#2F4F4F');
    });
    
    body.appendParagraph(" ");
    
    Logger.log("  → Criando tabela de serviços...");
    // TÍTULO SERVIÇOS CONTRATADOS
    const tituloServicos = body.appendParagraph("SERVIÇOS CONTRATADOS");
    tituloServicos.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
    tituloServicos.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(12)
        .setBold(true)
        .setForegroundColor('#8B4513');
    
    body.appendParagraph(" ");
    
    // TABELA DE SERVIÇOS
    const table = body.appendTable();
    table.setBorderWidth(1);
    table.setBorderColor('#CCCCCC');
    
    const headerRow = table.appendTableRow();
    headerRow.setMinimumHeight(35);
    const headers = ["PRODUTO", "QTD.", "VALOR UNIT.", "TOTAL"];
    const headerWidths = [250, 60, 90, 90];
    
    headers.forEach((text, index) => {
        const cell = headerRow.appendTableCell(text);
        cell.setWidth(headerWidths[index]);
        cell.setBackgroundColor('#8B4513');
        cell.setPaddingTop(10);
        cell.setPaddingBottom(10);
        cell.setPaddingLeft(10);
        cell.setPaddingRight(10);
        cell.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
        
        const p = cell.getChild(0).asParagraph();
        p.setAlignment(index === 0 ? DocumentApp.HorizontalAlignment.LEFT : DocumentApp.HorizontalAlignment.CENTER);
        p.editAsText()
            .setFontFamily('Georgia')
            .setFontSize(10)
            .setBold(true)
            .setForegroundColor('#FFFFFF');
    });
    
    let totalGeral = 0;
    Logger.log("  → Adicionando " + (data.itens ? data.itens.length : 0) + " itens...");
    (data.itens || []).forEach((item, index) => {
        const row = table.appendTableRow();
        row.setMinimumHeight(30);
        const bgColor = index % 2 === 0 ? '#FFFFFF' : '#FAF9F6';
        
        const cellProduto = row.appendTableCell(item.produto || "N/A");
        cellProduto.setBackgroundColor(bgColor);
        cellProduto.setPaddingTop(8);
        cellProduto.setPaddingBottom(8);
        cellProduto.setPaddingLeft(10);
        cellProduto.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
        cellProduto.getChild(0).asParagraph().editAsText()
            .setFontFamily('Georgia')
            .setFontSize(9)
            .setForegroundColor('#2F4F4F');
        
        const cellQtd = row.appendTableCell(item.quantidade ? item.quantidade.toString() : "0");
        cellQtd.setBackgroundColor(bgColor);
        cellQtd.setPaddingTop(8);
        cellQtd.setPaddingBottom(8);
        cellQtd.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
        cellQtd.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.CENTER);
        cellQtd.getChild(0).asParagraph().editAsText()
            .setFontFamily('Georgia')
            .setFontSize(9)
            .setForegroundColor('#2F4F4F');
        
        const cellValorUnit = row.appendTableCell(`R$ ${parseFloat(item.valorUnitario || 0).toFixed(2)}`);
        cellValorUnit.setBackgroundColor(bgColor);
        cellValorUnit.setPaddingTop(8);
        cellValorUnit.setPaddingBottom(8);
        cellValorUnit.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
        cellValorUnit.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.CENTER);
        cellValorUnit.getChild(0).asParagraph().editAsText()
            .setFontFamily('Georgia')
            .setFontSize(9)
            .setForegroundColor('#2F4F4F');
        
        const cellTotal = row.appendTableCell(`R$ ${parseFloat(item.totalItem || 0).toFixed(2)}`);
        cellTotal.setBackgroundColor(bgColor);
        cellTotal.setPaddingTop(8);
        cellTotal.setPaddingBottom(8);
        cellTotal.setPaddingRight(10);
        cellTotal.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
        cellTotal.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
        cellTotal.getChild(0).asParagraph().editAsText()
            .setFontFamily('Georgia')
            .setFontSize(9)
            .setForegroundColor('#2F4F4F');
        
        totalGeral += parseFloat(item.totalItem || 0);
    });
    
    Logger.log("  → Total calculado: R$ " + totalGeral.toFixed(2));
    
    const totalRow = table.appendTableRow();
    totalRow.setMinimumHeight(40);
    
    const cellTotalLabel = totalRow.appendTableCell("VALOR TOTAL");
    cellTotalLabel.setBackgroundColor('#D4AF37');
    cellTotalLabel.setPaddingTop(12);
    cellTotalLabel.setPaddingBottom(12);
    cellTotalLabel.setPaddingLeft(10);
    cellTotalLabel.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
    cellTotalLabel.getChild(0).asParagraph().editAsText()
        .setFontFamily('Georgia')
        .setFontSize(11)
        .setBold(true)
        .setForegroundColor('#2F4F4F');
    
    totalRow.appendTableCell("").setBackgroundColor('#D4AF37');
    totalRow.appendTableCell("").setBackgroundColor('#D4AF37');
    
    const cellTotalValor = totalRow.appendTableCell(`R$ ${totalGeral.toFixed(2)}`);
    cellTotalValor.setBackgroundColor('#D4AF37');
    cellTotalValor.setPaddingTop(12);
    cellTotalValor.setPaddingBottom(12);
    cellTotalValor.setPaddingRight(10);
    cellTotalValor.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
    cellTotalValor.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
    cellTotalValor.getChild(0).asParagraph().editAsText()
        .setFontFamily('Georgia')
        .setFontSize(12)
        .setBold(true)
        .setForegroundColor('#2F4F4F');
    
    body.appendParagraph(" ");
    body.appendParagraph(" ");
    
    Logger.log("  → Adicionando obrigações...");
    // OBRIGAÇÕES DA CONTRATADA
    const tituloObrigContratada = body.appendParagraph("OBRIGAÇÕES DA CONTRATADA");
    tituloObrigContratada.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(11)
        .setBold(true)
        .setForegroundColor('#8B4513');
    
    const obrigContratada = [
        "• Produzir e entregar os doces conforme descrito no contrato, garantindo a qualidade e apresentação dos produtos.",
        "• Cumprir os prazos acordados para produção e entrega.",
        "• Utilizar ingredientes de qualidade e seguir padrões rigorosos de higiene e manipulação de alimentos.",
        "• Manter comunicação com o Contratante sobre quaisquer ajustes necessários no pedido."
    ];
    
    obrigContratada.forEach(item => {
        const p = body.appendParagraph(item);
        p.editAsText()
            .setFontFamily('Georgia')
            .setFontSize(9)
            .setForegroundColor('#2F4F4F');
        p.setLineSpacing(1.4);
    });
    
    body.appendParagraph(" ");
    
    // OBRIGAÇÕES DA CONTRATANTE
    const tituloObrigContratante = body.appendParagraph("OBRIGAÇÕES DA CONTRATANTE");
    tituloObrigContratante.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(11)
        .setBold(true)
        .setForegroundColor('#8B4513');
    
    const obrigContratante = [
        "• Informar corretamente todos os detalhes do evento, incluindo data, horário e local de entrega dos doces.",
        "• Efetuar os pagamentos nos prazos estipulados no contrato.",
        "• Garantir a disponibilidade de um espaço adequado para a montagem e armazenamento dos doces no local do evento, quando aplicável.",
        "• Avisar a Contratada sobre qualquer alteração no evento com no mínimo 7 dias de antecedência.",
        "• Caso necessário, fornecer informações sobre possíveis restrições alimentares dos convidados."
    ];
    
    obrigContratante.forEach(item => {
        const p = body.appendParagraph(item);
        p.editAsText()
            .setFontFamily('Georgia')
            .setFontSize(9)
            .setForegroundColor('#2F4F4F');
        p.setLineSpacing(1.4);
    });
    
    body.appendParagraph(" ");
    body.appendParagraph(" ");
    
    // FORMA DE PAGAMENTO
    const pagamento = body.appendParagraph(`Forma de Pagamento: ${data.formaPagamento || "N/A"}`);
    pagamento.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(10)
        .setBold(true)
        .setForegroundColor('#2F4F4F');
    
    body.appendParagraph(" ");
    body.appendParagraph(" ");
    
    Logger.log("  → Adicionando seção de assinaturas...");
    // ASSINATURAS
    const tituloAssinatura = body.appendParagraph("ASSINATURAS");
    tituloAssinatura.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    tituloAssinatura.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(11)
        .setBold(true)
        .setForegroundColor('#8B4513');
    
    body.appendParagraph(" ");
    body.appendParagraph(" ");
    
    const assinaturaContratante = body.appendParagraph("____________________________________");
    assinaturaContratante.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    assinaturaContratante.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(10)
        .setForegroundColor('#2F4F4F');
    
    const nomeContratante = body.appendParagraph(`CONTRATANTE: ${data.nomeCliente || "N/A"}`);
    nomeContratante.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    nomeContratante.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(9)
        .setForegroundColor('#2F4F4F');
    
    body.appendParagraph(" ");
    body.appendParagraph(" ");
    
    const assinaturaContratada = body.appendParagraph("____________________________________");
    assinaturaContratada.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    assinaturaContratada.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(10)
        .setForegroundColor('#2F4F4F');
    
    const nomeContratada = body.appendParagraph("CONTRATADA: Regina Ribas");
    nomeContratada.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    nomeContratada.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(9)
        .setForegroundColor('#2F4F4F');
    
    body.appendParagraph(" ");
    body.appendParagraph(" ");
    
    Logger.log("  → Adicionando rodapé...");
    // RODAPÉ
    const rodape = body.appendParagraph("Regina Ribas Doces Finos\nRua Madre Mary Marceline 175, Itaipu, Niterói - RJ\nContato: (21) 96648-6222");
    rodape.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    rodape.editAsText()
        .setFontFamily('Georgia')
        .setFontSize(8)
        .setForegroundColor('#696969');
    rodape.setLineSpacing(1.4);
    
    Logger.log("  → Salvando e convertendo para PDF...");
    doc.saveAndClose();
    const pdfBlob = doc.getAs(MimeType.PDF);
    
    Logger.log("  → Excluindo documento temporário...");
    DriveApp.getFileById(doc.getId()).setTrashed(true);
    
    Logger.log("  → PDF do contrato criado com sucesso!");
    return pdfBlob;
}

function doGet() {
    return HtmlService.createHtmlOutputFromFile('index.html')
        .setSandboxMode(HtmlService.SandboxMode.IFRAME);
}
