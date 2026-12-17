const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = 3000;

// Pool de conexões com o PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  port: 5432,
  user: process.env.DB_USER || 'appuser',
  password: process.env.DB_PASSWORD || 'secret',
  database: process.env.DB_NAME || 'appdb',
});

// Cria a tabela na inicialização, se não existir
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS mensagens (
      id SERIAL PRIMARY KEY,
      texto TEXT NOT NULL,
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

app.use(express.json());

// GET /mensagens — lista todas as mensagens
app.get('/mensagens', async (req, res) => {
  const result = await pool.query('SELECT * FROM mensagens ORDER BY id');
  res.json(result.rows);
});

// POST /mensagens — insere uma nova mensagem
app.post('/mensagens', async (req, res) => {
  const { texto } = req.body;
  const result = await pool.query(
    'INSERT INTO mensagens (texto) VALUES ($1) RETURNING *',
    [texto]
  );
  res.status(201).json(result.rows[0]);
});

app.listen(PORT, async () => {
  await initDb();
  console.log(`API rodando na porta ${PORT}`);
});