# Fonte dos livros — privada

Crie `private/` localmente e copie os PDFs completos fornecidos pelo responsável, sem substituir versões anteriores. O ZIP não inclui os PDFs, que já estão na conversa original. `inventory.json` identifica os três arquivos recebidos e seus hashes calculados sobre os uploads. Adicione novas entradas para os demais livros, erratas e revisões. Não inclua livros, extrações privadas nem dados de campanha em Git ou builds. Não envie para serviços externos sem autorização.

Páginas de PDF são contadas a partir de 1, páginas impressas são as indicadas na obra. Ao catalogar uma regra, registre ambas quando possível e cite a seção. Tabelas em imagem devem ser conferidas visualmente. Se texto e tabela divergirem, registrar questão e aguardar orientação; não inferir.

Campos mínimos: bookId, title, revision, filename, pageCount, sha256, receivedDate, rightsStatus, reviewStatus. Os três arquivos iniciais estão `partial` e `unconfirmed` para distribuição. As fontes adicionais não estão identificadas aqui.
