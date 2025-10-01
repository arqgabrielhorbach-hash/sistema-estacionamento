# 🚗 Sistema de Estacionamento Rotativo

Sistema completo de gerenciamento de estacionamento rotativo desenvolvido com Electron e React.

![Logo](icon.png)

## 📋 Características

- ✅ **Gestão de Entradas e Saídas**: Controle completo de veículos com registro de placa, horários e valores
- 🖨️ **Impressão Automática**: Suporte para impressoras térmicas com configuração flexível
- 📊 **Relatórios Detalhados**: Geração de relatórios diários com totalizadores por forma de pagamento
- 🎨 **Editor de Layout**: Personalize completamente os recibos e relatórios (modo visual e HTML)
- 💾 **Persistência de Dados**: Armazenamento local com localStorage
- 🔍 **Busca Rápida**: Localização de veículos por placa ou código de barras
- 💰 **Múltiplas Formas de Pagamento**: Dinheiro, PIX, Cartão de Débito e Crédito
- ⚙️ **Configurações Flexíveis**: Ajuste de valores por hora, impressoras e layouts

## 🚀 Tecnologias

- **Electron** - Framework para aplicações desktop
- **React** - Biblioteca para interface de usuário
- **Vite** - Build tool e dev server
- **Tailwind CSS** - Framework CSS utilitário
- **Radix UI** - Componentes acessíveis
- **date-fns** - Manipulação de datas
- **Lucide React** - Ícones

## 📦 Instalação

### Download do Instalador

Baixe a versão mais recente do instalador na seção [Releases](../../releases).

O instalador suporta:
- ✅ Windows 64 bits
- ✅ Windows 32 bits

### Instalação Manual

1. Execute o instalador `Sistema de Estacionamento Setup 2.1.0.exe`
2. Siga as instruções na tela
3. O aplicativo será instalado e um atalho será criado na área de trabalho

## 🛠️ Desenvolvimento

### Pré-requisitos

- Node.js 22.x ou superior
- npm ou pnpm

### Instalação das Dependências

```bash
npm install
# ou
pnpm install
```

### Executar em Modo Desenvolvimento

```bash
# Terminal 1 - Servidor de desenvolvimento Vite
npm run dev

# Terminal 2 - Electron
npm run electron:dev
```

### Build para Produção

```bash
# Build do frontend
npm run build

# Build do Electron (gera instalador)
npm run electron:build
```

O instalador será gerado na pasta `release/`.

## 📖 Manual de Uso

### Configuração Inicial

1. **Configurar Valores**: Acesse **Configurações** → **Valores** e defina o preço por hora
2. **Configurar Impressora**: Acesse **Configurações** → **Impressoras** e selecione sua impressora térmica
3. **Personalizar Layout**: Acesse **Configurações** → **Layout de Impressão** para customizar recibos e relatórios

### Registrar Entrada

1. Vá para a aba **Entradas**
2. Digite a placa do veículo
3. Clique em **Registrar Entrada**
4. O recibo será impresso automaticamente (se configurado)

### Registrar Saída

1. Vá para a aba **Saídas**
2. Digite a placa ou código de barras do recibo
3. Selecione a forma de pagamento
4. Clique em **Registrar Saída**
5. O recibo de saída será impresso automaticamente

### Gerar Relatórios

1. Vá para a aba **Relatórios**
2. Selecione o período desejado
3. Clique em **Gerar Relatório**
4. Visualize os totalizadores por forma de pagamento
5. Clique em **Imprimir Relatório** para gerar uma cópia física

### Editor de Layout HTML

O sistema permite editar o HTML completo dos recibos e relatórios:

1. Acesse **Configurações** → **Layout de Impressão**
2. Clique em **📝 Editar HTML**
3. Edite o código HTML diretamente
4. Visualize as mudanças em tempo real no preview
5. Clique em **💾 Salvar HTML** para aplicar

**Variáveis disponíveis para recibos:**
- `{{entryTime}}` - Horário de entrada
- `{{exitTime}}` - Horário de saída
- `{{totalMinutes}}` - Total de minutos
- `{{hours}}` - Horas
- `{{minutes}}` - Minutos
- `{{totalAmount}}` - Valor total
- `{{paymentMethod}}` - Forma de pagamento
- `{{timestamp}}` - Data e hora atual

**Variáveis disponíveis para relatórios:**
- `{{date}}` - Data do relatório
- `{{totalAmount}}` - Valor total
- `{{reportLines}}` - Linhas do relatório
- `{{timestamp}}` - Data e hora atual

## 🔧 Estrutura do Projeto

```
estacionamento/
├── src/                      # Código-fonte React
│   ├── components/          # Componentes React
│   │   ├── ui/             # Componentes de UI (Radix UI)
│   │   ├── LayoutEditor.jsx # Editor de layout
│   │   └── ...
│   ├── App.jsx             # Componente principal
│   └── main.jsx            # Entry point React
├── main.js                  # Processo principal Electron
├── preload.js              # Script de preload Electron
├── icon.ico                # Ícone da aplicação (Windows)
├── icon.png                # Ícone da aplicação (PNG)
├── package.json            # Dependências e scripts
├── vite.config.js          # Configuração Vite
└── tailwind.config.js      # Configuração Tailwind
```

## 🐛 Solução de Problemas

### Impressora não imprime

1. Verifique se a impressora está ligada e conectada
2. Acesse **Configurações** → **Impressoras**
3. Clique em **Atualizar Lista** e selecione a impressora correta
4. Teste com **Imprimir Teste**

### Dados não são salvos

- Os dados são salvos automaticamente no localStorage do navegador
- Não feche o aplicativo durante operações de salvamento
- Em caso de perda de dados, verifique se há backups no diretório de instalação

### Erro ao abrir o aplicativo

- Certifique-se de que tem permissões de administrador
- Reinstale o aplicativo
- Verifique se o Windows Defender não está bloqueando

## 📝 Changelog

### v2.1.0 (01/10/2025)

- ✅ Correção do editor HTML (tela em branco)
- ✅ Adição de ícone personalizado
- ✅ Suporte para Windows 32 e 64 bits
- ✅ Melhorias na interface de configuração de impressoras
- ✅ Sistema de logging detalhado para debug

### v2.0.0

- 🎨 Editor de layout visual e HTML
- 🖨️ Configuração de impressoras
- 📊 Relatórios detalhados
- 💾 Persistência de dados

### v1.0.0

- 🚀 Versão inicial
- ✅ Gestão de entradas e saídas
- 🖨️ Impressão básica de recibos

## 📄 Licença

Este projeto é de propriedade de **E | Pinheiro 2314 Estacionamento Rotativo**.

Copyright © 2025 E | Pinheiro 2314 Estacionamento Rotativo. Todos os direitos reservados.

## 👥 Autor

Desenvolvido para **E | Pinheiro 2314 Estacionamento Rotativo**

## 🤝 Suporte

Para suporte técnico ou dúvidas, entre em contato através do GitHub Issues.

---

**Versão:** 2.1.0  
**Data de Lançamento:** 01/10/2025
