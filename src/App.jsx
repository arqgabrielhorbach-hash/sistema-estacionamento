import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Clock, Car, Settings, Calculator, FileText, AlertCircle, CheckCircle, Trash2, Printer } from 'lucide-react'
import logoEIPinheiro from './assets/logo-pinheiro.png'
import { testRecords } from './testData.js' // Importar dados de teste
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
  
  const printReceipt = (record) => {
    // Criar URL com parâmetros para o template de recibo
    const receiptUrl = `/receipt-template.html?entry=${encodeURIComponent(record.entryTime)}&exit=${encodeURIComponent(record.exitTime)}&duration=${encodeURIComponent(formatTime(record.totalMinutes))}&amount=${encodeURIComponent(record.totalAmount.toFixed(2))}&payment=${encodeURIComponent(record.paymentMethod)}&date=${encodeURIComponent(record.timestamp)}`;
    
    // Abrir em uma nova janela
    const printWindow = window.open(receiptUrl, '_blank');
    
    // Fechar a janela após a impressão
    if (printWindow) {
      printWindow.onafterprint = function() {
        printWindow.close();
      };
    }
  };
  
  const handlePrintReceipt = (record) => {
    printReceipt(record);
  };

  // Nova função para imprimir relatório de todos os registros
  const handlePrintAllRecords = () => {
    if (dailyRecords.length === 0) {
      alert("Não há registros para imprimir.");
      return;
    }

    // Codificar os dados dos registros para passar via URL
    const encodedData = encodeURIComponent(JSON.stringify(dailyRecords));
    
    // Criar URL para o template de relatório
    const reportUrl = `/report-template.html?data=${encodedData}`;
    
    // Abrir em uma nova janela
    const printWindow = window.open(reportUrl, '_blank');
    
    // Fechar a janela após a impressão
    if (printWindow) {
      printWindow.onafterprint = function() {
        printWindow.close();
      };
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

        <Tabs defaultValue="calculator" className="w-full">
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
            <Card className="shadow-lg max-w-md mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-gray-600" />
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
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default App
