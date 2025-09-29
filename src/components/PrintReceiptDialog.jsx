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
    
    // Gerar o HTML do recibo
    const receiptHTML = generateReceiptHTML(record);
    
    // Criar uma nova janela para impressão
    const printWindow = window.open('', '_blank');
    printWindow.document.write(receiptHTML);
    printWindow.document.close();
    
    // Imprimir após carregar o conteúdo
    printWindow.onload = function() {
      printWindow.print();
      printWindow.onafterprint = function() {
        printWindow.close();
      };
    };
    
    // Chamar o callback de impressão
    if (onPrint) onPrint();
    
    // Fechar o diálogo
    onClose();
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
