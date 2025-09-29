// Função para formatar o tempo em horas e minutos
const formatTime = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}min`;
};

// Função para gerar o HTML do recibo
export const generateReceiptHTML = (record) => {
  const currentDate = new Date().toLocaleString('pt-BR');
  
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
            font-size: 10px;
            width: 200px;
            margin: 0 auto;
            text-align: center;
        }
        img {
            width: 200px;
            margin-bottom: 10px;
        }
        p {
            margin: 2px 0;
        }
    </style>
</head>
<body>
    <div style="font-family: 'monospace', monospace; font-size: 10px; width: 200px; margin: 0 auto; text-align: center;">
        <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663167076529/OMXysbRtKKLowUIC.png" alt="EI Pinheiro" style="width: 200px; margin-bottom: 10px;" />
        <p>Rua Pinheiro Machado, 2314</p>
        <p>Centro | Caxias do Sul-RS</p>
        <p>CNPJ 62.215.724/0001-00</p>
        <p style="margin-bottom: 5px;"></p>
        <p style="text-align: right;">${currentDate}</p>
        <p>____________________________________</p>
        <p>Entrada: ${record.entryTime}</p>
        <p>Saída: ${record.exitTime}</p>
        <p>Permanência: ${formatTime(record.totalMinutes)}</p>
        <p>____________________________________</p>
        <p>Valor Total: R$ ${record.totalAmount.toFixed(2)}</p>
        <p>Forma Pagamento: ${record.paymentMethod}</p>
        <p>____________________________________</p>
        <p>SEM VALOR FISCAL</p>
    </div>
</body>
</html>
  `;
};
