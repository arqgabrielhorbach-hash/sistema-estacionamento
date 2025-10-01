# Guia de Debug - Problema de Impressão

## Versão com Debug Ativado

Esta versão inclui:
- **DevTools aberto automaticamente** para visualizar logs do console
- **Logs detalhados** no código de impressão
- **Tratamento de erros aprimorado** com alertas

## Como Usar Esta Versão para Debug

### 1. Instalar a Versão de Debug

Execute o arquivo `Sistema_Estacionamento_v2.1_DEBUG.exe` e instale normalmente.

### 2. Abrir a Aplicação

Quando abrir o sistema, você verá:
- A aplicação principal
- **Uma janela de DevTools (Developer Tools)** ao lado

### 3. Testar a Impressão

1. Registre uma entrada de veículo
2. Registre a saída com pagamento
3. Clique em "Imprimir Recibo"
4. **Observe a janela DevTools**

### 4. O Que Observar no Console

Na aba **Console** do DevTools, você deve ver mensagens como:

```
Tentando abrir janela de impressão...
Resultado do window.open: [object Window] ou null
Escrevendo conteúdo na janela...
Conteúdo escrito, aguardando carregamento...
Focando janela e iniciando impressão...
Impressão iniciada
Janela fechada
```

### 5. Possíveis Cenários

#### Cenário A: `window.open` retorna `null`
```
Tentando abrir janela de impressão...
Resultado do window.open: null
Falha ao abrir janela de impressão
```

**Significado**: O Electron está bloqueando a abertura de novas janelas.

**Solução**: O problema está na configuração do `setWindowOpenHandler` no `main.js`.

#### Cenário B: Janela abre mas não imprime
```
Tentando abrir janela de impressão...
Resultado do window.open: [object Window]
Escrevendo conteúdo na janela...
Conteúdo escrito, aguardando carregamento...
Focando janela e iniciando impressão...
Erro ao imprimir: [mensagem de erro]
```

**Significado**: A janela abre mas há erro ao chamar `print()`.

**Solução**: Pode ser necessário ajustar as permissões da janela de impressão.

#### Cenário C: Nenhuma mensagem aparece
```
(nada no console)
```

**Significado**: O código de impressão não está sendo executado.

**Solução**: Verificar se o evento de clique está funcionando corretamente.

## Informações para Reportar

Ao testar esta versão, por favor reporte:

1. **O que aparece no console** quando você tenta imprimir
2. **Se alguma janela nova abre** (mesmo que em branco)
3. **Se aparece algum alerta** na tela
4. **Qualquer mensagem de erro** em vermelho no console

## Configuração Atual do Electron

### main.js - setWindowOpenHandler

```javascript
mainWindow.webContents.setWindowOpenHandler(({ url }) => {
  if (url === 'about:blank' || url === '') {
    return {
      action: 'allow',
      overrideBrowserWindowOptions: {
        width: 800,
        height: 600,
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true,
          webSecurity: false
        }
      }
    };
  }
  return { action: 'deny' };
});
```

Esta configuração deveria:
- Permitir abertura de janelas com URL `about:blank` ou vazia
- Criar janelas de 800x600 pixels
- Desabilitar `webSecurity` para permitir operações de impressão

## Próximos Passos Baseados no Debug

Dependendo do que você observar no console, podemos:

1. **Se `window.open` retorna null**: Ajustar o `setWindowOpenHandler` ou usar uma abordagem diferente
2. **Se a janela abre mas não imprime**: Ajustar as permissões da janela ou usar API nativa do Electron
3. **Se nada acontece**: Verificar event handlers e fluxo de execução

## Alternativas de Implementação

Se a abordagem atual não funcionar, podemos tentar:

### Opção 1: Usar IPC do Electron
Comunicação entre renderer e main process para impressão nativa.

### Opção 2: Usar webContents.print()
API nativa do Electron para impressão sem abrir nova janela.

### Opção 3: Gerar PDF e abrir
Gerar PDF do recibo e abrir com visualizador do sistema.

## Removendo o Debug

Após identificar o problema, podemos remover:
- A linha `mainWindow.webContents.openDevTools()` em produção
- Os `console.log()` do código de impressão
- Os `try-catch` excessivos (manter apenas os necessários)
