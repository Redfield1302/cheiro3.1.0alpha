# Cheiro Print Client

Cliente local para impressao automatica do Cheiro Gestor em Windows e Linux.

Ele roda no computador onde a impressora esta instalada e escuta em:

```txt
http://127.0.0.1:49731
```

## Windows

1. Instale Node.js 20 ou superior.
2. Entre na pasta `print-client`.
3. Execute `install-windows.cmd`.
4. Ajuste `config.json` se quiser fixar uma impressora especifica.
5. Inicie agora com `npm.cmd start` ou reinicie o Windows para iniciar pelo agendador.

## Linux

1. Instale Node.js 20 ou superior e CUPS (`lp`/`lpstat`).
2. Entre na pasta `print-client`.
3. Execute:

```bash
chmod +x install-linux.sh
./install-linux.sh
```

## Configuracao

Copie `config.example.json` para `config.json`:

```json
{
  "host": "127.0.0.1",
  "port": 49731,
  "printerName": "",
  "paper": "56",
  "copies": 1
}
```

- `printerName` vazio usa a impressora padrao do sistema.
- `paper` pode ser `56` ou `80`.

## Endpoints

- `GET /health`: status do cliente.
- `GET /printers`: tenta listar impressoras instaladas.
- `POST /print`: imprime uma comanda.

Exemplo:

```bash
curl -X POST http://127.0.0.1:49731/print \
  -H "Content-Type: application/json" \
  -d "{\"paper\":\"56\",\"content\":\"TESTE\nTOTAL 10,00\n\"}"
```
