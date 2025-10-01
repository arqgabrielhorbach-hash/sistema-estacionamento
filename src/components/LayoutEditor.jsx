import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'

export function LayoutEditor({
  mode = 'receipt', // 'receipt' ou 'report'
  receiptLayout,
  reportLayout,
  onReceiptLayoutChange,
  onReportLayoutChange,
  onResetReceiptLayout,
  onResetReportLayout,
  generateReceiptPreview,
  generateReportPreview,
  onSaveCustomHTML
}) {
  const [receiptEditMode, setReceiptEditMode] = useState('visual') // 'visual' ou 'html'
  const [receiptHtmlCode, setReceiptHtmlCode] = useState('')
  const [reportEditMode, setReportEditMode] = useState('visual') // 'visual' ou 'html'
  const [reportHtmlCode, setReportHtmlCode] = useState('')
  
  console.log('🔄 LayoutEditor RENDERIZANDO');
  console.log('  mode:', mode);
  console.log('  receiptEditMode:', receiptEditMode);
  console.log('  receiptHtmlCode length:', receiptHtmlCode?.length || 0);
  
  // Editor de Recibo
  if (mode === 'receipt') {
    console.log('  → Renderizando editor de RECIBO');
    console.log('  → receiptEditMode:', receiptEditMode);
    
    return (
      <div className="grid grid-cols-2 gap-6">
        {/* Formulário de Edição */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-lg">Configurações do Recibo</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                console.log('=== BOTÃO EDITAR HTML CLICADO ===');
                console.log('receiptEditMode atual:', receiptEditMode);
                try {
                  if (receiptEditMode === 'visual') {
                    console.log('1. Entrando no modo HTML...');
                    console.log('2. Chamando generateReceiptPreview()...');
                    const html = generateReceiptPreview();
                    console.log('3. HTML retornado, length:', html?.length || 0);
                    console.log('4. Primeiros 100 chars:', html?.substring(0, 100));
                    console.log('5. Setando receiptHtmlCode...');
                    setReceiptHtmlCode(html || '<!-- HTML vazio -->');
                    console.log('6. receiptHtmlCode setado com sucesso');
                    console.log('7. Mudando receiptEditMode para "html"...');
                    setReceiptEditMode('html');
                    console.log('8. receiptEditMode mudado com sucesso');
                    console.log('=== FIM DO ONCLICK ===');
                  } else {
                    console.log('Voltando para modo visual');
                    setReceiptEditMode('visual');
                  }
                } catch (error) {
                  console.error('❌ ERRO CAPTURADO:', error);
                  console.error('Stack:', error.stack);
                  alert('Erro ao carregar HTML: ' + error.message);
                }
              }}
            >
              {receiptEditMode === 'visual' ? '📝 Editar HTML' : '👁️ Modo Visual'}
            </Button>
          </div>

          {(() => {
            console.log('🎯 Renderizando condicional, receiptEditMode:', receiptEditMode);
            
            if (receiptEditMode === 'visual') {
              console.log('  ✓ Entrando no bloco VISUAL');
              return (
                // Modo Visual - Campos individuais
                <>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="receipt-show-logo"
                      checked={receiptLayout.showLogo}
                      onChange={(e) => onReceiptLayoutChange({ ...receiptLayout, showLogo: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <Label htmlFor="receipt-show-logo">Mostrar Logo</Label>
                  </div>

                  <div>
                    <Label htmlFor="receipt-logo-url">URL do Logo</Label>
                    <Input
                      id="receipt-logo-url"
                      value={receiptLayout.logoUrl}
                      onChange={(e) => onReceiptLayoutChange({ ...receiptLayout, logoUrl: e.target.value })}
                      placeholder="https://exemplo.com/logo.png"
                    />
                  </div>

                  <div>
                    <Label htmlFor="receipt-header1">Cabeçalho Linha 1</Label>
                    <Input
                      id="receipt-header1"
                      value={receiptLayout.headerLine1}
                      onChange={(e) => onReceiptLayoutChange({ ...receiptLayout, headerLine1: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="receipt-header2">Cabeçalho Linha 2</Label>
                    <Input
                      id="receipt-header2"
                      value={receiptLayout.headerLine2}
                      onChange={(e) => onReceiptLayoutChange({ ...receiptLayout, headerLine2: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="receipt-header3">Cabeçalho Linha 3</Label>
                    <Input
                      id="receipt-header3"
                      value={receiptLayout.headerLine3}
                      onChange={(e) => onReceiptLayoutChange({ ...receiptLayout, headerLine3: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="receipt-footer">Texto do Rodapé</Label>
                    <Input
                      id="receipt-footer"
                      value={receiptLayout.footerText}
                      onChange={(e) => onReceiptLayoutChange({ ...receiptLayout, footerText: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="receipt-font-size">Tamanho da Fonte</Label>
                    <Input
                      id="receipt-font-size"
                      value={receiptLayout.fontSize}
                      onChange={(e) => onReceiptLayoutChange({ ...receiptLayout, fontSize: e.target.value })}
                      placeholder="10px"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="receipt-show-timestamp"
                      checked={receiptLayout.showTimestamp}
                      onChange={(e) => onReceiptLayoutChange({ ...receiptLayout, showTimestamp: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <Label htmlFor="receipt-show-timestamp">Mostrar Data e Hora</Label>
                  </div>

                  <div className="pt-4">
                    <Button 
                      variant="outline" 
                      onClick={onResetReceiptLayout}
                      className="w-full"
                    >
                      Restaurar Padrão
                    </Button>
                  </div>
                </>
              );
            } else {
              console.log('  ✓ Entrando no bloco HTML');
              console.log('  → receiptHtmlCode:', receiptHtmlCode?.substring(0, 50));
              
              return (
                // Modo HTML - Editor de código
                <>
                  <div className="space-y-2">
                    <Label>Editor HTML</Label>
                    <p className="text-xs text-gray-500">
                      Edite o HTML completo do recibo. O preview atualiza em tempo real.
                    </p>
                    <textarea
                      value={receiptHtmlCode}
                      onChange={(e) => setReceiptHtmlCode(e.target.value)}
                      className="w-full h-[500px] font-mono text-sm p-3 border rounded resize-none"
                      spellCheck="false"
                    />
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setReceiptHtmlCode(generateReceiptPreview())
                      }}
                      className="flex-1"
                    >
                      Resetar HTML
                    </Button>
                    
                    <Button 
                      variant="outline"
                      onClick={() => setReceiptEditMode('visual')}
                      className="flex-1"
                    >
                      Voltar ao Visual
                    </Button>
                    
                    <Button 
                      onClick={() => {
                        console.log('  → onClick Salvar HTML chamado');
                        onSaveCustomHTML(receiptHtmlCode);
                        alert('✅ HTML salvo com sucesso!\n\nAgora este HTML será usado nas impressões.');
                      }}
                      className="flex-1"
                    >
                      💾 Salvar HTML
                    </Button>
                  </div>
                  
                  <p className="text-xs text-green-600">
                    💡 Dica: Use variáveis como {'{'}{'{'} entryTime {'}'}{'}'},  {'{'}{'{'} exitTime {'}'}{'}'},  {'{'}{'{'} totalAmount {'}'}{'}'},  etc. para dados dinâmicos.
                  </p>
                </>
              );
            }
          })()}
        </div>

        {/* Preview */}
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Preview do Recibo</h3>
          <div className="flex justify-center">
            <div 
              className="border rounded p-4 bg-white overflow-auto max-h-[600px]"
              style={{ width: '80mm' }}
              dangerouslySetInnerHTML={{ 
                __html: (() => {
                  console.log('>>> RENDERIZANDO PREVIEW <<<');
                  console.log('receiptEditMode:', receiptEditMode);
                  console.log('receiptHtmlCode existe?', !!receiptHtmlCode);
                  try {
                    if (receiptEditMode === 'html') {
                      console.log('→ Modo HTML detectado');
                      console.log('→ receiptHtmlCode length:', receiptHtmlCode?.length);
                      if (!receiptHtmlCode) {
                        console.log('→ receiptHtmlCode vazio, retornando "Carregando..."');
                        return '<p>Carregando...</p>';
                      }
                      console.log('→ Processando variáveis...');
                      const processed = receiptHtmlCode
                        .replace(/\{\{entryTime\}\}/g, '08:30')
                        .replace(/\{\{exitTime\}\}/g, '10:45')
                        .replace(/\{\{totalMinutes\}\}/g, '135')
                        .replace(/\{\{hours\}\}/g, '2')
                        .replace(/\{\{minutes\}\}/g, '15')
                        .replace(/\{\{totalAmount\}\}/g, '21.00')
                        .replace(/\{\{paymentMethod\}\}/g, 'Dinheiro')
                        .replace(/\{\{timestamp\}\}/g, new Date().toLocaleString('pt-BR'));
                      console.log('→ HTML processado, length:', processed.length);
                      console.log('→ Primeiros 200 chars:', processed.substring(0, 200));
                      return processed;
                    } else {
                      console.log('→ Modo Visual, chamando generateReceiptPreview()');
                      const preview = generateReceiptPreview();
                      console.log('→ Preview gerado, length:', preview?.length);
                      return preview;
                    }
                  } catch (error) {
                    console.error('❌ ERRO NO PREVIEW:', error);
                    console.error('Stack:', error.stack);
                    return '<p style="color: red;">Erro ao renderizar preview: ' + error.message + '</p>';
                  }
                })()
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Editor de Relatório
  if (mode === 'report') {
    console.log('  → Renderizando editor de RELATÓRIO');
    console.log('  → reportEditMode:', reportEditMode);
    
    return (
      <div className="grid grid-cols-2 gap-6">
        {/* Formulário de Edição */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-lg">Configurações do Relatório</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                try {
                  if (reportEditMode === 'visual') {
                    // Ao mudar para HTML, gerar o HTML atual
                    const html = generateReportPreview();
                    console.log('HTML do relatório gerado:', html ? 'OK' : 'VAZIO');
                    setReportHtmlCode(html || '<!-- HTML vazio -->');
                    setReportEditMode('html');
                  } else {
                    setReportEditMode('visual');
                  }
                } catch (error) {
                  console.error('Erro ao mudar modo:', error);
                  alert('Erro ao carregar HTML: ' + error.message);
                }
              }}
            >
              {reportEditMode === 'visual' ? '📝 Editar HTML' : '👁️ Modo Visual'}
            </Button>
          </div>

          {(() => {
            console.log('🎯 Renderizando condicional RELATÓRIO, reportEditMode:', reportEditMode);
            
            if (reportEditMode === 'visual') {
              console.log('  ✓ Entrando no bloco VISUAL (relatório)');
              return (
                // Modo Visual - Campos individuais
                <>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="report-show-logo"
                      checked={reportLayout.showLogo}
                      onChange={(e) => onReportLayoutChange({ ...reportLayout, showLogo: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <Label htmlFor="report-show-logo">Mostrar Logo</Label>
                  </div>

                  <div>
                    <Label htmlFor="report-logo-url">URL do Logo</Label>
                    <Input
                      id="report-logo-url"
                      value={reportLayout.logoUrl}
                      onChange={(e) => onReportLayoutChange({ ...reportLayout, logoUrl: e.target.value })}
                      placeholder="https://exemplo.com/logo.png"
                    />
                  </div>

                  <div>
                    <Label htmlFor="report-title">Título do Relatório</Label>
                    <Input
                      id="report-title"
                      value={reportLayout.title}
                      onChange={(e) => onReportLayoutChange({ ...reportLayout, title: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="report-header1">Cabeçalho Linha 1</Label>
                    <Input
                      id="report-header1"
                      value={reportLayout.headerLine1}
                      onChange={(e) => onReportLayoutChange({ ...reportLayout, headerLine1: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="report-header2">Cabeçalho Linha 2</Label>
                    <Input
                      id="report-header2"
                      value={reportLayout.headerLine2}
                      onChange={(e) => onReportLayoutChange({ ...reportLayout, headerLine2: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="report-header3">Cabeçalho Linha 3</Label>
                    <Input
                      id="report-header3"
                      value={reportLayout.headerLine3}
                      onChange={(e) => onReportLayoutChange({ ...reportLayout, headerLine3: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="report-footer">Texto do Rodapé</Label>
                    <Input
                      id="report-footer"
                      value={reportLayout.footerText}
                      onChange={(e) => onReportLayoutChange({ ...reportLayout, footerText: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="report-font-size">Tamanho da Fonte</Label>
                    <Input
                      id="report-font-size"
                      value={reportLayout.fontSize}
                      onChange={(e) => onReportLayoutChange({ ...reportLayout, fontSize: e.target.value })}
                      placeholder="10px"
                    />
                  </div>

                  <div className="pt-4">
                    <Button 
                      variant="outline" 
                      onClick={onResetReportLayout}
                      className="w-full"
                    >
                      Restaurar Padrão
                    </Button>
                  </div>
                </>
              );
            } else {
              console.log('  ✓ Entrando no bloco HTML (relatório)');
              console.log('  → reportHtmlCode:', reportHtmlCode?.substring(0, 50));
              
              return (
                // Modo HTML - Editor de código
                <>
                  <div className="space-y-2">
                    <Label>Editor HTML</Label>
                    <p className="text-xs text-gray-500">
                      Edite o HTML completo do relatório. O preview atualiza em tempo real.
                    </p>
                    <textarea
                      value={reportHtmlCode}
                      onChange={(e) => setReportHtmlCode(e.target.value)}
                      className="w-full h-[500px] font-mono text-sm p-3 border rounded resize-none"
                      spellCheck="false"
                    />
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setReportHtmlCode(generateReportPreview())
                      }}
                      className="flex-1"
                    >
                      Resetar HTML
                    </Button>
                    
                    <Button 
                      variant="outline"
                      onClick={() => setReportEditMode('visual')}
                      className="flex-1"
                    >
                      Voltar ao Visual
                    </Button>
                    
                    <Button 
                      onClick={() => {
                        onSaveCustomHTML(reportHtmlCode);
                        alert('✅ HTML salvo com sucesso!\n\nAgora este HTML será usado nos relatórios.');
                      }}
                      className="flex-1"
                    >
                      💾 Salvar HTML
                    </Button>
                  </div>
                  
                  <p className="text-xs text-green-600">
                    💡 Dica: Use variáveis como {'{'}{'{'} date {'}'}{'}'},  {'{'}{'{'} totalAmount {'}'}{'}'},  {'{'}{'{'} reportLines {'}'}{'}'},  etc. para dados dinâmicos.
                  </p>
                </>
              );
            }
          })()}
        </div>

        {/* Preview */}
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Preview do Relatório</h3>
          <div className="flex justify-center">
            <div 
              className="border rounded p-4 bg-white overflow-auto max-h-[600px]"
              style={{ width: '210mm', minHeight: '297mm' }}
              dangerouslySetInnerHTML={{ 
                __html: (() => {
                  console.log('>>> RENDERIZANDO PREVIEW DO RELATÓRIO <<<');
                  console.log('reportEditMode:', reportEditMode);
                  console.log('reportHtmlCode existe?', !!reportHtmlCode);
                  try {
                    if (reportEditMode === 'html') {
                      console.log('→ Modo HTML detectado (relatório)');
                      console.log('→ reportHtmlCode length:', reportHtmlCode?.length);
                      if (!reportHtmlCode) {
                        console.log('→ reportHtmlCode vazio, retornando "Carregando..."');
                        return '<p>Carregando...</p>';
                      }
                      console.log('→ Processando variáveis do relatório...');
                      const processed = reportHtmlCode
                        .replace(/\{\{totalAmount\}\}/g, '75.00')
                        .replace(/\{\{reportLines\}\}/g, '08:30 - 10:45 | 2h 15min | R$ 21.00 (Dinheiro)\n10:00 - 11:30 | 1h 30min | R$ 15.00 (PIX)\n...')
                        .replace(/\{\{date\}\}/g, new Date().toLocaleDateString('pt-BR'))
                        .replace(/\{\{timestamp\}\}/g, new Date().toLocaleString('pt-BR'));
                      console.log('→ HTML do relatório processado, length:', processed.length);
                      return processed;
                    } else {
                      console.log('→ Modo Visual (relatório), chamando generateReportPreview()');
                      const preview = generateReportPreview();
                      console.log('→ Preview do relatório gerado, length:', preview?.length);
                      return preview;
                    }
                  } catch (error) {
                    console.error('❌ ERRO NO PREVIEW DO RELATÓRIO:', error);
                    console.error('Stack:', error.stack);
                    return '<p style="color: red;">Erro ao renderizar preview: ' + error.message + '</p>';
                  }
                })()
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  return null;
}
