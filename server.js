const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const bcrypt = require('bcrypt');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// In-memory storage for the password hash
let storedHash = null;

// AES Configuration
// For this demo, we use a fixed key and IV to ensure consistency.
// AES-256-CBC requires 32 byte key and 16 byte IV.
const ENCRYPTION_KEY = crypto.scryptSync('mySecretKey', 'salt', 32);
const IV = Buffer.alloc(16, 0); // Using 0-filled IV for simplicity in this demo.

app.post('/encrypt', (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ error: 'Missing text' });

        const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, IV);
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');

        res.json({ encrypted });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/decrypt', (req, res) => {
    try {
        const { encrypted } = req.body;
        if (!encrypted) return res.status(400).json({ error: 'Missing encrypted text' });

        const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, IV);
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');

        res.json({ text: decrypted });
    } catch (err) {
        res.status(500).json({ error: 'Decryption failed', details: err.message });
    }
});

const fs = require('fs');
const DATA_FILE = 'datos.json';

app.post('/hash', async (req, res) => {
    try {
        const { password } = req.body;
        if (!password) return res.status(400).json({ error: 'Missing password' });

        const saltRounds = 10;
        const hash = await bcrypt.hash(password, saltRounds);

        // Store in memory
        storedHash = hash;

        // Persist to file
        let fileData = [];
        if (fs.existsSync(DATA_FILE)) {
            try {
                const raw = fs.readFileSync(DATA_FILE, 'utf8');
                fileData = JSON.parse(raw);
            } catch (e) {
                console.error("Error reading data file:", e);
            }
        }
        if (!Array.isArray(fileData)) fileData = [];

        fileData.push({
            type: 'password_hash',
            hash: hash,
            timestamp: new Date().toISOString()
        });

        fs.writeFileSync(DATA_FILE, JSON.stringify(fileData, null, 4));

        res.json({ hash });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/verify', async (req, res) => {
    try {
        const { password } = req.body;
        if (!password) return res.status(400).json({ error: 'Missing password' });

        if (!storedHash) {
            return res.json({ ok: false, message: 'No hash stored yet' });
        }

        const match = await bcrypt.compare(password, storedHash);
        res.json({ ok: match });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/', (req, res) => {
    res.send('Node.js Encryption Server Ready');
});

app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});
