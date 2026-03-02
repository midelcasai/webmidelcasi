const express = require('express');
const XLSX = require('xlsx');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const EXCEL_FILE = path.join(__dirname, 'clientes.xlsx');

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Initialize Excel file if it doesn't exist
function initExcel() {
  if (!fs.existsSync(EXCEL_FILE)) {
    const wb = XLSX.utils.book_new();
    const wsData = [['Nombre', 'Email', 'Empresa', 'Mensaje', 'Fecha']];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    ws['!cols'] = [
      { wch: 25 }, { wch: 35 }, { wch: 30 }, { wch: 50 }, { wch: 20 }
    ];
    XLSX.utils.book_append_sheet(wb, ws, 'Clientes');
    XLSX.writeFile(wb, EXCEL_FILE);
    console.log('Excel file created: clientes.xlsx');
  }
}

// POST /api/subscribe - add email to Excel
app.post('/api/subscribe', (req, res) => {
  const { nombre, email, empresa, mensaje } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Email inválido' });
  }

  try {
    initExcel();
    const wb = XLSX.readFile(EXCEL_FILE);
    const ws = wb.Sheets['Clientes'];
    const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

    // Check for duplicate email
    const emails = data.slice(1).map(row => row[1]);
    if (emails.includes(email)) {
      return res.status(409).json({ success: false, message: 'Este email ya está registrado' });
    }

    const fecha = new Date().toLocaleString('es-ES', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });

    data.push([
      nombre || '',
      email,
      empresa || '',
      mensaje || '',
      fecha
    ]);

    const newWs = XLSX.utils.aoa_to_sheet(data);
    newWs['!cols'] = [
      { wch: 25 }, { wch: 35 }, { wch: 30 }, { wch: 50 }, { wch: 20 }
    ];
    wb.Sheets['Clientes'] = newWs;
    XLSX.writeFile(wb, EXCEL_FILE);

    console.log(`New subscriber: ${email} | ${nombre || 'Sin nombre'} | ${fecha}`);
    res.json({ success: true, message: '¡Gracias! Te contactaré pronto.' });

  } catch (err) {
    console.error('Error saving to Excel:', err);
    res.status(500).json({ success: false, message: 'Error del servidor' });
  }
});

// GET /api/clientes - download Excel file
app.get('/api/clientes', (req, res) => {
  initExcel();
  res.download(EXCEL_FILE, 'clientes_midelcasi.xlsx');
});

// Serve HTML pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/conferencias', (req, res) => res.sendFile(path.join(__dirname, 'public', 'conferencias.html')));
app.get('/sobre-mi', (req, res) => res.sendFile(path.join(__dirname, 'public', 'sobre-mi.html')));
app.get('/contacto', (req, res) => res.sendFile(path.join(__dirname, 'public', 'contacto.html')));

app.listen(PORT, () => {
  initExcel();
  console.log(`Server running on http://localhost:${PORT}`);
});
