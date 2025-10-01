import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Printer } from 'lucide-react';
import { generateReceiptHTML } from '@/receiptTemplate';

const PrintReceiptDialog = ({ isOpen, onClose, record, onPrint }) => {
  const handlePrint = () => {
    if (!record) return;
    
    try {
      // Gerar o HTML do recibo
      const receiptHTML = generateReceiptHTML(record);
      
      console.log('Tentando abrir janela de impressão...');
      
      // Criar uma nova janela para impressão
      const printWindow = window.open('about:blank', '_blank', 'width=800,height=600');
      
      console.log('Resultado do window.open:', printWindow);
      
      if (!printWindow || printWindow.closed) {
        console.error('Falha ao abrir janela de impressão');
        alert('Não foi possível abrir a janela de impressão. Verifique se popups estão permitidos.');
        return;
      }
      
      console.log('Escrevendo conteúdo na janela...');
      printWindow.document.open();
      printWindow.document.write(receiptHTML);
      printWindow.document.close();
      
      console.log('Conteúdo escrito, aguardando carregamento...');
      
      // Aguardar um pouco para garantir que o conteúdo foi carregado
      setTimeout(() => {
        try {
          console.log('Focando janela e iniciando impressão...');
          printWindow.focus();
          printWindow.print();
          
          console.log('Impressão iniciada');
          
          // Fechar após impressão
          setTimeout(() => {
            if (!printWindow.closed) {
              printWindow.close();
              console.log('Janela fechada');
            }
          }, 1000);
        } catch (err) {
          console.error('Erro ao imprimir:', err);
        }
      }, 500);
      
      // Chamar o callback de impressão
      if (onPrint) onPrint();
      
      // Fechar o diálogo
      onClose();
    } catch (error) {
      console.error('Erro no handlePrint:', error);
      alert('Erro ao tentar imprimir: ' + error.message);
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-blue-600" />
            Imprimir Recibo
          </AlertDialogTitle>
          <AlertDialogDescription>
            Deseja imprimir o comprovante de pagamento?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>Não</AlertDialogCancel>
          <AlertDialogAction onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700">
            Sim, Imprimir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default PrintReceiptDialog;
