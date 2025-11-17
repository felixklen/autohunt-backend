const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.json({ message: '🚀 AutoHunt Backend Online!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});