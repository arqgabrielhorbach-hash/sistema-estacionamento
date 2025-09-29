// Dados de exemplo para o relatório
const sampleRecords = [
  {
    id: 1,
    entryTime: "08:30",
    exitTime: "09:45",
    totalMinutes: 75,
    totalAmount: 15.00,
    paymentMethod: "PIX",
    timestamp: "29/09/2025 09:45:23"
  },
  {
    id: 2,
    entryTime: "09:15",
    exitTime: "10:30",
    totalMinutes: 75,
    totalAmount: 15.00,
    paymentMethod: "DÉBITO",
    timestamp: "29/09/2025 10:30:45"
  },
  {
    id: 3,
    entryTime: "10:00",
    exitTime: "12:15",
    totalMinutes: 135,
    totalAmount: 27.00,
    paymentMethod: "CRÉDITO",
    timestamp: "29/09/2025 12:15:12"
  },
  {
    id: 4,
    entryTime: "11:30",
    exitTime: "11:50",
    totalMinutes: 20,
    totalAmount: 6.00,
    paymentMethod: "DINHEIRO",
    timestamp: "29/09/2025 11:50:37"
  },
  {
    id: 5,
    entryTime: "12:45",
    exitTime: "14:30",
    totalMinutes: 105,
    totalAmount: 21.00,
    paymentMethod: "PIX",
    timestamp: "29/09/2025 14:30:05"
  },
  {
    id: 6,
    entryTime: "13:15",
    exitTime: "13:45",
    totalMinutes: 30,
    totalAmount: 6.00,
    paymentMethod: "DINHEIRO",
    timestamp: "29/09/2025 13:45:18"
  },
  {
    id: 7,
    entryTime: "14:00",
    exitTime: "16:30",
    totalMinutes: 150,
    totalAmount: 30.00,
    paymentMethod: "DÉBITO",
    timestamp: "29/09/2025 16:30:42"
  },
  {
    id: 8,
    entryTime: "15:30",
    exitTime: "17:00",
    totalMinutes: 90,
    totalAmount: 18.00,
    paymentMethod: "CRÉDITO",
    timestamp: "29/09/2025 17:00:29"
  }
];

// Converter para JSON e codificar para URL
const encodedData = encodeURIComponent(JSON.stringify(sampleRecords));

// Gerar URL para visualização do relatório
const reportUrl = `report-template.html?data=${encodedData}`;

console.log("URL para visualização do relatório:");
console.log(reportUrl);

// Criar link para abrir o relatório
document.write('<a href="' + reportUrl + '" target="_blank">Abrir Relatório de Exemplo</a>');
