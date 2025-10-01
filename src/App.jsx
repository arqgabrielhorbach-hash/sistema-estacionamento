import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Clock, Car, Settings, Calculator, FileText, AlertCircle, CheckCircle, Trash2, Printer } from 'lucide-react'
import logoEIPinheiro from './assets/logo-pinheiro.png'
import { testRecords } from './testData.js' // Importar dados de teste
import { LayoutEditor } from './components/LayoutEditor.jsx'
import './App.css'

function App() {
  const [entryTime, setEntryTime] = useState('')
  const [currentTime, setCurrentTime] = useState('')
  const [pricePerPeriod, setPricePerPeriod] = useState(3.00)
  const [calculationResult, setCalculationResult] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState("")
  // Usar dados de teste para desenvolvimento
  const [dailyRecords, setDailyRecords] = useState([])
  const [debugInfo, setDebugInfo] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)
  const [showPrintConfirm, setShowPrintConfirm] = useState(false)
  const [currentRecord, setCurrentRecord] = useState(null)
  
  // Estados para configurações de impressão
  const [printers, setPrinters] = useState([])
  const [printSettings, setPrintSettings] = useState({
    receiptPrinter: '',
    reportPrinter: '',
    autoPrintReceipt: false,
    autoPrintReport: false
  })
  
  // Estados para configurações de layout
  const [receiptLayout, setReceiptLayout] = useState({
    showLogo: true,
    logoUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167076529/OMXysbRtKKLowUIC.png',
    headerLine1: 'Rua Pinheiro Machado, 2314',
    headerLine2: 'Centro | Caxias do Sul-RS',
    headerLine3: 'CNPJ 62.215.724/0001-00',
    footerText: 'SEM VALOR FISCAL',
    fontSize: '10px',
    showTimestamp: true,
    customHTML: '' // HTML customizado salvo
  })
  
  const [reportLayout, setReportLayout] = useState({
    showLogo: true,
    logoUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167076529/OMXysbRtKKLowUIC.png',
    title: 'Relatório de Estacionamento',
    headerLine1: 'Rua Pinheiro Machado, 2314',
    headerLine2: 'Centro | Caxias do Sul-RS',
    headerLine3: 'CNPJ 62.215.724/0001-00',
    fontSize: '9px',
    showDate: true,
    customHTML: '' // HTML customizado salvo
  })
  
  const [previewMode, setPreviewMode] = useState('receipt') // 'receipt' ou 'report'
  const [showReceiptEditor, setShowReceiptEditor] = useState(false)
  const [showReportEditor, setShowReportEditor] = useState(false)

  // Carregar dados salvos do localStorage ou usar dados de teste
  useEffect(() => {
    const savedRecords = localStorage.getItem('estacionamento-records')
    const savedPrice = localStorage.getItem('estacionamento-price')
    
    if (savedRecords) {
      try {
        setDailyRecords(JSON.parse(savedRecords))
      } catch (error) {
        console.error('Erro ao carregar registros:', error)
        // Usar dados de teste se houver erro
        setDailyRecords(testRecords)
      }
    } else {
      // Usar dados de teste se não houver registros salvos
      setDailyRecords(testRecords)
    }
    
    if (savedPrice) {
      setPricePerPeriod(parseFloat(savedPrice))
    }
  }, [])

  // Salvar dados no localStorage
  useEffect(() => {
    localStorage.setItem('estacionamento-records', JSON.stringify(dailyRecords))
  }, [dailyRecords])

  useEffect(() => {
    localStorage.setItem('estacionamento-price', pricePerPeriod.toString())
  }, [pricePerPeriod])

  // Atualizar horário atual a cada segundo
  useEffect(() => {
    const updateCurrentTime = () => {
      const now = new Date()
      const options = {
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
        timeZone: 'America/Sao_Paulo'
      };
      const timeString = now.toLocaleTimeString('pt-BR', options);
      setCurrentTime(timeString)
    }

    updateCurrentTime()
    const interval = setInterval(updateCurrentTime, 1000)

    return () => clearInterval(interval)
  }, [])

  // Carregar impressoras e configurações de impressão
  useEffect(() => {
    loadPrinters();
    loadPrintSettings();
    loadLayouts();
  }, [])

  // Calcular valor quando horário de entrada mudar
  useEffect(() => {
    if (entryTime && currentTime) {
      calculateAmount()
    } else {
      setCalculationResult(null)
      setDebugInfo('')
    }
  }, [entryTime, currentTime, pricePerPeriod])

  const calculateAmount = () => {
    if (!entryTime || !currentTime) {
      return
    }

    try {
      const [entryHour, entryMinute] = entryTime.split(':').map(Number)
      const [currentHour, currentMinute] = currentTime.split(':').map(Number)

      // Criar objetos Date para hoje
      const entryDate = new Date()
      entryDate.setHours(entryHour, entryMinute, 0, 0)

      const currentDate = new Date()
      currentDate.setHours(currentHour, currentMinute, 0, 0)

      // Se o horário atual for menor que o de entrada, assumir que é do dia seguinte
      if (currentDate < entryDate) {
        currentDate.setDate(currentDate.getDate() + 1)
      }

      const diffMs = currentDate - entryDate
      const diffMinutes = Math.floor(diffMs / (1000 * 60))

      // Garantir que não seja negativo
      if (diffMinutes < 0) {
        setDebugInfo(`Erro: Horário de entrada (${entryTime}) é posterior ao horário atual (${currentTime})`)
        return
      }

      // Calcular períodos de 15 minutos com tolerância de 5 minutos
      let periods = 0;
      if (diffMinutes > 0) {
        const fullPeriods = Math.floor(diffMinutes / 15);
        const remainingMinutes = diffMinutes % 15;
        if (remainingMinutes <= 5) {
          periods = fullPeriods > 0 ? fullPeriods : 1; // Mínimo de 1 período se houver tempo
        } else {
          periods = fullPeriods + 1;
        }
      } else {
        periods = 0; // Se o tempo for 0 ou negativo, 0 períodos
      }
      
      // Garantir um mínimo de 1 período se houver tempo de permanência
      if (diffMinutes > 0 && periods === 0) {
        periods = 1;
      }
      
      const amount = periods * pricePerPeriod

      const result = {
        totalMinutes: diffMinutes,
        periods: periods,
        totalAmount: amount
      }

      setCalculationResult(result)
      setDebugInfo(`Cálculo: ${diffMinutes}min = ${periods} período(s) × R$${pricePerPeriod.toFixed(2)} = R$${amount.toFixed(2)}`)

    } catch (error) {
      console.error('Erro no cálculo:', error)
      setCalculationResult(null)
      setDebugInfo(`Erro no cálculo: ${error.message}`)
    }
  }

  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}min`
  }

  const handleEntryTimeChange = (value) => {
    console.log("Horário de entrada alterado:", value)
    setEntryTime(value)
  }

  const handleConfirmPayment = () => {
    if (calculationResult && entryTime && currentTime && paymentMethod) {
      const newRecord = {
        id: Date.now(),
        entryTime: entryTime,
        exitTime: currentTime,
        totalAmount: calculationResult.totalAmount,
        paymentMethod: paymentMethod,
        totalMinutes: calculationResult.totalMinutes,
        periods: calculationResult.periods,
        timestamp: new Date().toLocaleString('pt-BR'),
        date: new Date().toLocaleDateString('pt-BR')
      };
      
      // Salvar o registro atual para impressão
      setCurrentRecord(newRecord);
      
      // Adicionar o registro à lista
      setDailyRecords((prevRecords) => [...prevRecords, newRecord]);
      
      // Mostrar diálogo de confirmação de impressão
      setShowPrintConfirm(true);
    }
  };

  const handlePrintConfirm = () => {
    if (currentRecord) {
      printReceipt(currentRecord);
    }
    
    setShowPrintConfirm(false);
    resetCalculation();
    setPaymentMethod("");
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handlePrintCancel = () => {
    setShowPrintConfirm(false);
    resetCalculation();
    setPaymentMethod("");
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const resetCalculation = () => {
    setEntryTime("")
    setCalculationResult(null)
    setDebugInfo('')
  }

  const getTotalDailyAmount = () => {
    return dailyRecords.reduce((total, record) => total + record.totalAmount, 0)
  }

  const getTotalAmountByPaymentMethod = (method) => {
    return dailyRecords
      .filter((record) => record.paymentMethod === method)
      .reduce((total, record) => total + record.totalAmount, 0)
  }

  const handleExportToCSV = () => {
    if (dailyRecords.length === 0) {
      alert("Não há registros para exportar.");
      return;
    }

    const headers = ["ID", "Data", "Hora de Entrada", "Hora de Saída", "Tempo Total (min)", "Períodos (15min)", "Valor Total", "Forma de Pagamento", "Data/Hora Registro"];
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(";") + "\n"
      + dailyRecords.map(record => 
          `${record.id};${record.date || new Date().toLocaleDateString('pt-BR')};${record.entryTime};${record.exitTime};${record.totalMinutes};${record.periods};${record.totalAmount.toFixed(2).replace(".", ",")};${record.paymentMethod};${record.timestamp}`
        ).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `registros_estacionamento_${new Date().toLocaleDateString("pt-BR").replace(/\//g, "-")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearAllRecords = () => {
    if (window.confirm("Tem certeza que deseja limpar todos os registros do dia?")) {
      setDailyRecords([]);
      localStorage.removeItem('estacionamento-records');
    }
  };

  const deleteRecord = (id) => {
    if (window.confirm("Tem certeza que deseja excluir este registro?")) {
      setDailyRecords(prev => prev.filter(record => record.id !== id));
    }
  };
  
  // Funções de gerenciamento de impressão
  const loadPrinters = async () => {
    if (window.electronAPI) {
      try {
        const printerList = await window.electronAPI.getPrinters();
        setPrinters(printerList);
      } catch (error) {
        console.error('Erro ao carregar impressoras:', error);
      }
    }
  };

  const loadPrintSettings = async () => {
    if (window.electronAPI) {
      try {
        const settings = await window.electronAPI.loadPrintSettings();
        if (settings) {
          setPrintSettings(settings);
          console.log('Configurações de impressão carregadas:', settings);
        }
      } catch (error) {
        console.error('Erro ao carregar configurações:', error);
      }
    }
  };

  const handlePrintSettingChange = async (key, value) => {
    const newSettings = { ...printSettings, [key]: value };
    setPrintSettings(newSettings);
    
    if (window.electronAPI) {
      try {
        await window.electronAPI.savePrintSettings(newSettings);
        console.log('Configurações salvas:', newSettings);
      } catch (error) {
        console.error('Erro ao salvar configurações:', error);
      }
    }
  };

  // Funções de gerenciamento de layouts
  const loadLayouts = () => {
    const savedReceiptLayout = localStorage.getItem('receiptLayout');
    const savedReportLayout = localStorage.getItem('reportLayout');
    
    if (savedReceiptLayout) {
      setReceiptLayout(JSON.parse(savedReceiptLayout));
    }
    
    if (savedReportLayout) {
      setReportLayout(JSON.parse(savedReportLayout));
    }
  };

  const saveReceiptLayout = (newLayout) => {
    setReceiptLayout(newLayout);
    localStorage.setItem('receiptLayout', JSON.stringify(newLayout));
  };

  const saveReportLayout = (newLayout) => {
    setReportLayout(newLayout);
    localStorage.setItem('reportLayout', JSON.stringify(newLayout));
  };

  const resetReceiptLayout = () => {
    const defaultLayout = {
      showLogo: true,
      logoUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167076529/OMXysbRtKKLowUIC.png',
      headerLine1: 'Rua Pinheiro Machado, 2314',
      headerLine2: 'Centro | Caxias do Sul-RS',
      headerLine3: 'CNPJ 62.215.724/0001-00',
      footerText: 'SEM VALOR FISCAL',
      fontSize: '10px',
      showTimestamp: true
    };
    saveReceiptLayout(defaultLayout);
  };

  const resetReportLayout = () => {
    const defaultLayout = {
      showLogo: true,
      logoUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167076529/OMXysbRtKKLowUIC.png',
      title: 'Relatório de Estacionamento',
      headerLine1: 'Rua Pinheiro Machado, 2314',
      headerLine2: 'Centro | Caxias do Sul-RS',
      headerLine3: 'CNPJ 62.215.724/0001-00',
      fontSize: '9px',
      showDate: true
    };
    saveReportLayout(defaultLayout);
  };

  // Funções para gerar preview
  const generateReceiptPreview = () => {
    const sampleRecord = {
      id: 1,
      entryTime: '08:30',
      exitTime: '10:45',
      totalMinutes: 135,
      totalAmount: 21.00,
      paymentMethod: 'Dinheiro',
      timestamp: new Date().toLocaleString('pt-BR')
    };
    return generateReceiptHTML(sampleRecord);
  };

  const generateReportPreview = () => {
    // Usar registros reais se houver, senão usar amostra
    if (dailyRecords.length > 0) {
      return generateReportHTML();
    } else {
      // Criar registros de amostra temporariamente
      const originalRecords = dailyRecords;
      const sampleRecords = [
        {
          id: 1,
          entryTime: '08:00',
          exitTime: '09:30',
          totalMinutes: 90,
          totalAmount: 15.00,
          paymentMethod: 'Dinheiro'
        },
        {
          id: 2,
          entryTime: '10:00',
          exitTime: '12:15',
          totalMinutes: 135,
          totalAmount: 21.00,
          paymentMethod: 'Cartão'
        }
      ];
      
      // Temporariamente substituir dailyRecords para preview
      const tempDailyRecords = dailyRecords;
      Object.defineProperty(window, 'tempDailyRecords', { value: sampleRecords, writable: true });
      
      // Gerar HTML com dados de amostra
      const totalAmount = sampleRecords.reduce((sum, record) => sum + record.totalAmount, 0);
      const totalRecords = sampleRecords.length;
      
      const reportLines = sampleRecords.map(record => `
        <div class="record">
          <p><strong>${record.entryTime} - ${record.exitTime}</strong></p>
          <p>Permanência: ${formatTime(record.totalMinutes)}</p>
          <p>Valor: R$ ${record.totalAmount.toFixed(2)} (${record.paymentMethod})</p>
          <p class="divider">- - - - - - - - - - - - - - - - - -</p>
        </div>
      `).join('');
      
      return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${reportLayout.title}</title>
    <style>
        body {
            font-family: monospace;
            font-size: ${reportLayout.fontSize};
            width: 80mm;
            margin: 0 auto;
            text-align: center;
            padding: 5mm;
        }
        img {
            width: 70mm;
            margin-bottom: 3mm;
        }
        p {
            margin: 1mm 0;
        }
        .record {
            text-align: left;
            margin: 2mm 0;
        }
        .divider {
            text-align: center;
        }
        .summary {
            margin-top: 3mm;
            font-weight: bold;
            border-top: 2px solid #000;
            padding-top: 2mm;
        }
    </style>
</head>
<body>
    <div>
        ${reportLayout.showLogo ? `<img src="${reportLayout.logoUrl}" alt="Logo" />` : ''}
        <p><strong>${reportLayout.title}</strong></p>
        <p>${reportLayout.headerLine1}</p>
        <p>${reportLayout.headerLine2}</p>
        <p>${reportLayout.headerLine3}</p>
        ${reportLayout.showDate ? `<p>Data: ${new Date().toLocaleDateString('pt-BR')}</p>` : ''}
        <p style="margin-bottom: 3mm;">____________________________________</p>
    </div>
    
    ${reportLines}
    
    <div class="summary">
        <p>Total de Registros: ${totalRecords}</p>
        <p>Valor Total: R$ ${totalAmount.toFixed(2)}</p>
    </div>
</body>
</html>
      `;
    }
  };

  // Função para gerar HTML do recibo com layout configurável
  const generateReceiptHTML = (record) => {
    // Se houver HTML customizado, usar ele (substituindo variáveis)
    if (receiptLayout.customHTML) {
      return receiptLayout.customHTML
        .replace(/\{\{entryTime\}\}/g, record.entryTime)
        .replace(/\{\{exitTime\}\}/g, record.exitTime || '--:--')
        .replace(/\{\{totalMinutes\}\}/g, record.totalMinutes || 0)
        .replace(/\{\{hours\}\}/g, Math.floor((record.totalMinutes || 0) / 60))
        .replace(/\{\{minutes\}\}/g, (record.totalMinutes || 0) % 60)
        .replace(/\{\{totalAmount\}\}/g, record.totalAmount?.toFixed(2) || '0.00')
        .replace(/\{\{paymentMethod\}\}/g, record.paymentMethod || 'N/A')
        .replace(/\{\{timestamp\}\}/g, new Date().toLocaleString('pt-BR'));
    }
    
    // Caso contrário, gerar HTML a partir dos campos visuais
    return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Recibo de Estacionamento</title>
    <style>
        body {
            font-family: monospace;
            font-size: ${receiptLayout.fontSize};
            width: 80mm;
            margin: 0 auto;
            text-align: center;
            padding: 5mm;
        }
        img {
            width: 70mm;
            margin-bottom: 3mm;
        }
        p {
            margin: 1mm 0;
        }
    </style>
</head>
<body>
    <div>
        ${receiptLayout.showLogo ? `<img src="${receiptLayout.logoUrl}" alt="Logo" />` : ''}
        <p>${receiptLayout.headerLine1}</p>
        <p>${receiptLayout.headerLine2}</p>
        <p>${receiptLayout.headerLine3}</p>
        <p style="margin-bottom: 3mm;"></p>
        ${receiptLayout.showTimestamp ? `<p style="text-align: right;">${record.timestamp || new Date().toLocaleString('pt-BR')}</p>` : ''}
        <p>____________________________________</p>
        <p>Entrada: ${record.entryTime}</p>
        <p>Saída: ${record.exitTime}</p>
        <p>Permanência: ${formatTime(record.totalMinutes)}</p>
        <p>____________________________________</p>
        <p>Valor Total: R$ ${record.totalAmount.toFixed(2)}</p>
        <p>Forma Pagamento: ${record.paymentMethod}</p>
        <p>____________________________________</p>
        <p>${receiptLayout.footerText}</p>
    </div>
</body>
</html>
      `;
  };

  const printReceipt = async (record) => {
    try {
      // Gerar HTML do recibo usando layout configurável
      const receiptHTML = generateReceiptHTML(record);
      
      // Verificar se impressão automática está habilitada e há impressora configurada
      if (window.electronAPI && printSettings.autoPrintReceipt && printSettings.receiptPrinter) {
        const result = await window.electronAPI.printReceipt(receiptHTML, printSettings.receiptPrinter);
        
        if (!result.success) {
          alert('Erro ao imprimir: ' + result.error);
        }
      } else {
        // Fallback: abrir janela de diálogo de impressão
        const printWindow = window.open('about:blank', '_blank', 'width=800,height=600');
        
        if (!printWindow || printWindow.closed) {
          alert('Não foi possível abrir a janela de impressão.');
          return;
        }
        
        printWindow.document.open();
        printWindow.document.write(receiptHTML);
        printWindow.document.close();
        
        setTimeout(() => {
          try {
            printWindow.focus();
            printWindow.print();
            
            setTimeout(() => {
              if (!printWindow.closed) {
                printWindow.close();
              }
            }, 1000);
          } catch (err) {
            console.error('Erro ao imprimir:', err);
          }
        }, 500);
      }
      
    } catch (error) {
      console.error('Erro em printReceipt:', error);
      alert('Erro ao tentar imprimir: ' + error.message);
    }
  };
  
  const handlePrintReceipt = (record) => {
    printReceipt(record);
  };

  // Função para gerar HTML do relatório em 80mm
  const generateReportHTML = () => {
    const totalAmount = dailyRecords.reduce((sum, record) => sum + record.totalAmount, 0);
    const totalRecords = dailyRecords.length;
    
    // Se houver HTML customizado, usar ele (substituindo variáveis)
    if (reportLayout.customHTML) {
      const reportLines = dailyRecords.map(record => `
        ${record.entryTime} - ${record.exitTime} | ${formatTime(record.totalMinutes)} | R$ ${record.totalAmount.toFixed(2)} (${record.paymentMethod})
      `).join('\n');
      
      return reportLayout.customHTML
        .replace(/\{\{totalRecords\}\}/g, totalRecords)
        .replace(/\{\{totalAmount\}\}/g, totalAmount.toFixed(2))
        .replace(/\{\{reportLines\}\}/g, reportLines)
        .replace(/\{\{date\}\}/g, new Date().toLocaleDateString('pt-BR'))
        .replace(/\{\{timestamp\}\}/g, new Date().toLocaleString('pt-BR'));
    }
    
    // Caso contrário, gerar HTML a partir dos campos visuais
    // Gerar linhas do relatório
    const reportLines = dailyRecords.map(record => `
      <div class="record">
        <p><strong>${record.entryTime} - ${record.exitTime}</strong></p>
        <p>Permanência: ${formatTime(record.totalMinutes)}</p>
        <p>Valor: R$ ${record.totalAmount.toFixed(2)} (${record.paymentMethod})</p>
        <p class="divider">- - - - - - - - - - - - - - - - - -</p>
      </div>
    `).join('');
    
    return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${reportLayout.title}</title>
    <style>
        body {
            font-family: monospace;
            font-size: ${reportLayout.fontSize};
            width: 80mm;
            margin: 0 auto;
            text-align: center;
            padding: 5mm;
        }
        img {
            width: 70mm;
            margin-bottom: 3mm;
        }
        p {
            margin: 1mm 0;
        }
        .record {
            text-align: left;
            margin: 2mm 0;
        }
        .divider {
            text-align: center;
        }
        .summary {
            margin-top: 3mm;
            font-weight: bold;
            border-top: 2px solid #000;
            padding-top: 2mm;
        }
    </style>
</head>
<body>
    <div>
        ${reportLayout.showLogo ? `<img src="${reportLayout.logoUrl}" alt="Logo" />` : ''}
        <p><strong>${reportLayout.title}</strong></p>
        <p>${reportLayout.headerLine1}</p>
        <p>${reportLayout.headerLine2}</p>
        <p>${reportLayout.headerLine3}</p>
        ${reportLayout.showDate ? `<p>Data: ${new Date().toLocaleDateString('pt-BR')}</p>` : ''}
        <p style="margin-bottom: 3mm;">____________________________________</p>
    </div>
    
    ${reportLines}
    
    <div class="summary">
        <p>Total de Registros: ${totalRecords}</p>
        <p>Valor Total: R$ ${totalAmount.toFixed(2)}</p>
    </div>
</body>
</html>
    `;
  };

  // Nova função para imprimir relatório de todos os registros
  const handlePrintAllRecords = async () => {
    if (dailyRecords.length === 0) {
      alert("Não há registros para imprimir.");
      return;
    }

    try {
      // Gerar HTML do relatório usando layout configurável
      const reportHTML = generateReportHTML();
      
      // Verificar se impressão automática está habilitada e há impressora configurada
      if (window.electronAPI && printSettings.autoPrintReport && printSettings.reportPrinter) {
        const result = await window.electronAPI.printReport(reportHTML, printSettings.reportPrinter);
        
        if (!result.success) {
          alert('Erro ao imprimir: ' + result.error);
        }
      } else {
        // Fallback: abrir janela de diálogo de impressão
        const printWindow = window.open('about:blank', '_blank', 'width=800,height=600');
        
        if (!printWindow || printWindow.closed) {
          alert('Não foi possível abrir a janela de impressão.');
          return;
        }
        
        printWindow.document.open();
        printWindow.document.write(reportHTML);
        printWindow.document.close();
        
        setTimeout(() => {
          try {
            printWindow.focus();
            printWindow.print();
            
            setTimeout(() => {
              if (!printWindow.closed) {
                printWindow.close();
              }
            }, 1000);
          } catch (err) {
            console.error('Erro ao imprimir relatório:', err);
          }
        }, 500);
      }
      
    } catch (error) {
      console.error('Erro em handlePrintAllRecords:', error);
      alert('Erro ao tentar imprimir relatório: ' + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header com Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <img 
              src={logoEIPinheiro} 
              alt="EI Pinheiro - Estacionamento Rotativo" 
              className="h-20 object-contain"
            />
          </div>
        </div>

        {/* Mensagem de Sucesso */}
        {showSuccess && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-green-800">Pagamento confirmado com sucesso!</span>
          </div>
        )}
        
        {/* Diálogo de Confirmação de Impressão */}
        {showPrintConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
              <div className="flex items-center gap-2 mb-4">
                <Printer className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold">Imprimir Recibo</h3>
              </div>
              <p className="mb-6 text-gray-600">Deseja imprimir o comprovante de pagamento?</p>
              <div className="flex justify-end gap-2">
                <button 
                  onClick={handlePrintCancel}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Não
                </button>
                <button 
                  onClick={handlePrintConfirm}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Sim, Imprimir
                </button>
              </div>
            </div>
          </div>
        )}

        <Tabs defaultValue="calculator" className="w-full" onValueChange={(value) => {
          if (value === 'calculator') {
            // Quando mudar para aba Saídas, focar no campo de entrada após um pequeno delay
            setTimeout(() => {
              document.getElementById('entry-time')?.focus();
            }, 100);
          }
        }}>
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="calculator" className="flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              Saídas
            </TabsTrigger>
            <TabsTrigger value="records" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Registros ({dailyRecords.length})
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Configurações
            </TabsTrigger>
          </TabsList>

          {/* Aba Saídas (antiga Calculadora) */}
          <TabsContent value="calculator">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Card de Entrada de Dados */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Car className="w-5 h-5 text-blue-600" />
                    Dados do Veículo
                  </CardTitle>
                  <CardDescription>
                    Informe o horário de entrada do veículo
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="entry-time">Horário de Entrada</Label>
                    <Input
                      id="entry-time"
                      type="time"
                      value={entryTime}
                      onChange={(e) => handleEntryTimeChange(e.target.value)}
                      onInput={(e) => handleEntryTimeChange(e.target.value)}
                      onBlur={(e) => handleEntryTimeChange(e.target.value)}
                      className="text-lg"
                      placeholder="--:--"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Horário Atual</Label>
                    <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-md">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span className="text-lg font-mono">{currentTime}</span>
                      <Badge variant="secondary">Automático</Badge>
                    </div>
                  </div>

                  {debugInfo && (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
                        <span className="text-sm text-yellow-800">{debugInfo}</span>
                      </div>
                    </div>
                  )}

                  <Button 
                    onClick={resetCalculation} 
                    variant="outline" 
                    className="w-full"
                  >
                    Limpar Dados
                  </Button>
                </CardContent>
              </Card>

              {/* Card de Resultado */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-green-600" />
                    Cálculo do Valor
                  </CardTitle>
                  <CardDescription>
                    Valor a ser cobrado pelo estacionamento
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {calculationResult ? (
                    <>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="p-3 bg-blue-50 rounded-md">
                          <p className="text-gray-600">Tempo Total</p>
                          <p className="font-semibold text-blue-700">
                            {formatTime(calculationResult.totalMinutes)}
                          </p>
                        </div>
                        <div className="p-3 bg-purple-50 rounded-md">
                          <p className="text-gray-600">Períodos (15min)</p>
                          <p className="font-semibold text-purple-700">
                            {calculationResult.periods} período{calculationResult.periods !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 bg-green-50 rounded-lg border-2 border-green-200">
                        <p className="text-sm text-gray-600 mb-1">Valor Total</p>
                        <p className="text-3xl font-bold text-green-700">
                          R$ {calculationResult.totalAmount.toFixed(2)}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="payment-method">Forma de Pagamento</Label>
                        <select
                          id="payment-method"
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="">Selecione...</option>
                          <option value="PIX">PIX</option>
                          <option value="DÉBITO">Débito</option>
                          <option value="CRÉDITO">Crédito</option>
                          <option value="DINHEIRO">Dinheiro</option>
                        </select>
                      </div>

                      <Button 
                        onClick={handleConfirmPayment} 
                        disabled={!paymentMethod} 
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                      >
                        Confirmar Pagamento
                      </Button>

                      <div className="text-xs text-gray-500 space-y-1">
                        <p>• Cobrança a cada 15 minutos</p>
                        <p>• Tolerância de 5 minutos por período</p>
                        <p>• Valor por período: R$ {pricePerPeriod.toFixed(2)}</p>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Informe o horário de entrada para calcular o valor</p>
                      {entryTime && (
                        <p className="text-sm mt-2">
                          Aguardando cálculo para entrada às {entryTime}...
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Aba Registros do Dia */}
          <TabsContent value="records">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gray-600" />
                  Registros do Dia
                </CardTitle>
                <CardDescription>
                  Histórico de pagamentos registrados
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dailyRecords.length > 0 ? (
                  <>
                    <div className="mb-4 p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Total Arrecadado:</span>
                        <span className="text-2xl font-bold text-green-700">
                          R$ {getTotalDailyAmount().toFixed(2)}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {dailyRecords.length} registro{dailyRecords.length !== 1 ? 's' : ''}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <Button 
                        onClick={handleExportToCSV} 
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        Exportar CSV
                      </Button>
                      <Button 
                        onClick={handlePrintAllRecords}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-1"
                      >
                        <Printer className="w-4 h-4" />
                        Imprimir Relatório
                      </Button>
                      <Button 
                        onClick={clearAllRecords} 
                        variant="outline"
                        className="text-red-600 border-red-300 hover:bg-red-50"
                        type="button"
                      >
                        Limpar Tudo
                      </Button>
                    </div>

                    <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <h4 className="font-semibold mb-2">Totais por Forma de Pagamento</h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex justify-between">
                          <span>PIX:</span>
                          <span className="font-medium">R$ {getTotalAmountByPaymentMethod("PIX").toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Débito:</span>
                          <span className="font-medium">R$ {getTotalAmountByPaymentMethod("DÉBITO").toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Crédito:</span>
                          <span className="font-medium">R$ {getTotalAmountByPaymentMethod("CRÉDITO").toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Dinheiro:</span>
                          <span className="font-medium">R$ {getTotalAmountByPaymentMethod("DINHEIRO").toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entrada</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Saída</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tempo</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pagamento</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {dailyRecords.map((record) => (
                            <tr key={record.id} className="hover:bg-gray-50">
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{record.entryTime}</td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{record.exitTime}</td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{formatTime(record.totalMinutes)}</td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">R$ {record.totalAmount.toFixed(2)}</td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                <Badge variant="outline">{record.paymentMethod}</Badge>
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 flex gap-2">
                                <button
                                  onClick={() => handlePrintReceipt(record)}
                                  className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                                  type="button"
                                >
                                  <Printer className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => deleteRecord(record.id)}
                                  className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                                  type="button"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Nenhum registro de pagamento ainda.</p>
                    <p className="text-sm mt-1">Os registros aparecerão aqui após confirmar pagamentos.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba Configurações */}
          <TabsContent value="settings">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Card de Configurações de Preço */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-gray-600" />
                    Configurações de Preço
                  </CardTitle>
                  <CardDescription>
                    Ajuste o valor cobrado por período de 15 minutos
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Preço por Período (15 minutos)</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                        R$
                      </span>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={pricePerPeriod}
                        onChange={(e) => setPricePerPeriod(parseFloat(e.target.value) || 0)}
                        className="pl-10 text-lg"
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold mb-2">Simulação de Preços</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>15 min:</span>
                        <span>R$ {pricePerPeriod.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>30 min:</span>
                        <span>R$ {(pricePerPeriod * 2).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>1 hora:</span>
                        <span>R$ {(pricePerPeriod * 4).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>2 horas:</span>
                        <span>R$ {(pricePerPeriod * 8).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500">
                    <p>• O valor será aplicado imediatamente aos cálculos</p>
                    <p>• Recomendado: R$ 3,00 a R$ 8,00 por período</p>
                    <p>• Configurações são salvas automaticamente</p>
                  </div>
                </CardContent>
              </Card>

              {/* Card de Configurações de Impressão */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Printer className="w-5 h-5 text-blue-600" />
                    Configurações de Impressão
                  </CardTitle>
                  <CardDescription>
                    Configure a impressora e impressão automática
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Impressora para Recibos */}
                  <div className="space-y-2">
                    <Label htmlFor="receipt-printer">Impressora de Recibos</Label>
                    <select
                      id="receipt-printer"
                      value={printSettings.receiptPrinter || ''}
                      onChange={(e) => handlePrintSettingChange('receiptPrinter', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione uma impressora</option>
                      {printers.map((printer) => (
                        <option key={printer.name} value={printer.name}>
                          {printer.displayName || printer.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Impressora para Relatórios */}
                  <div className="space-y-2">
                    <Label htmlFor="report-printer">Impressora de Relatórios</Label>
                    <select
                      id="report-printer"
                      value={printSettings.reportPrinter || ''}
                      onChange={(e) => handlePrintSettingChange('reportPrinter', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione uma impressora</option>
                      {printers.map((printer) => (
                        <option key={printer.name} value={printer.name}>
                          {printer.displayName || printer.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Impressão Automática */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="auto-print-receipt" className="cursor-pointer">
                        Imprimir recibos automaticamente
                      </Label>
                      <input
                        type="checkbox"
                        id="auto-print-receipt"
                        checked={printSettings.autoPrintReceipt || false}
                        onChange={(e) => handlePrintSettingChange('autoPrintReceipt', e.target.checked)}
                        className="w-4 h-4 text-blue-600 cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="auto-print-report" className="cursor-pointer">
                        Imprimir relatórios automaticamente
                      </Label>
                      <input
                        type="checkbox"
                        id="auto-print-report"
                        checked={printSettings.autoPrintReport || false}
                        onChange={(e) => handlePrintSettingChange('autoPrintReport', e.target.checked)}
                        className="w-4 h-4 text-blue-600 cursor-pointer"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={loadPrinters}
                    className="w-full"
                    variant="outline"
                  >
                    Atualizar Lista de Impressoras
                  </Button>

                  <div className="text-xs text-gray-500">
                    <p>• Impressão automática envia direto para a impressora</p>
                    <p>• Sem impressão automática, abrirá janela de diálogo</p>
                    <p>• Configurações são salvas automaticamente</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Botões para Editar Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Layout do Recibo
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Personalize o cabeçalho, rodapé e aparência dos recibos impressos.
                  </p>
                  <Button 
                    onClick={() => setShowReceiptEditor(true)}
                    className="w-full"
                  >
                    Editar Layout do Recibo
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Layout do Relatório
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Personalize o cabeçalho e aparência dos relatórios impressos.
                  </p>
                  <Button 
                    onClick={() => setShowReportEditor(true)}
                    className="w-full"
                  >
                    Editar Layout do Relatório
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modal do Editor de Recibo */}
      {showReceiptEditor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Editor de Layout do Recibo</h2>
              <Button 
                variant="ghost" 
                onClick={() => setShowReceiptEditor(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕ Fechar
              </Button>
            </div>
            <div className="p-6">
              <LayoutEditor
                mode="receipt"
                receiptLayout={receiptLayout}
                onReceiptLayoutChange={saveReceiptLayout}
                onResetReceiptLayout={resetReceiptLayout}
                generateReceiptPreview={generateReceiptPreview}
                onSaveCustomHTML={(html) => {
                  const newLayout = { ...receiptLayout, customHTML: html };
                  setReceiptLayout(newLayout);
                  localStorage.setItem('receipt-layout', JSON.stringify(newLayout));
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Modal do Editor de Relatório */}
      {showReportEditor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Editor de Layout do Relatório</h2>
              <Button 
                variant="ghost" 
                onClick={() => setShowReportEditor(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕ Fechar
              </Button>
            </div>
            <div className="p-6">
              <LayoutEditor
                mode="report"
                reportLayout={reportLayout}
                onReportLayoutChange={saveReportLayout}
                onResetReportLayout={resetReportLayout}
                generateReportPreview={generateReportPreview}
                onSaveCustomHTML={(html) => {
                  const newLayout = { ...reportLayout, customHTML: html };
                  setReportLayout(newLayout);
                  localStorage.setItem('report-layout', JSON.stringify(newLayout));
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
