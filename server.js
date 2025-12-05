
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Fix for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001; // Backend runs on 3001
const DB_FILE = path.join(__dirname, 'db.json');

app.use(cors()); // Allow frontend to talk to backend
app.use(express.json({ limit: '50mb' })); // Support large payloads

// Initialize DB file if not exists
if (!fs.existsSync(DB_FILE)) {
    const initialData = {
        vehicles: [], drivers: [], attendance: [], overtime: [], fuel: [],
        daily_reports: [], official_use: [], private_use: [], pol_prices: [],
        school_duty: [], school_employees: [], conveyance: [], job_orders: [],
        spd_reporting: [], log_book: [], budget: [], pol_utilized: [],
        pol_exp_rs: [], pol_monthly: [], pol_rs: [], pol_report: [],
        pol_state: [], pol_soi_entries: [], pol_soi_monthly: [],
        routes: [], route_passengers: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
}

// 1. GET ALL DATA (On App Load)
app.get('/api/db', (req, res) => {
    fs.readFile(DB_FILE, 'utf8', (err, data) => {
        if (err) return res.status(500).send("Error reading DB");
        res.json(JSON.parse(data));
    });
});

// 2. SAVE SPECIFIC SECTION
app.post('/api/save/:section', (req, res) => {
    const section = req.params.section;
    const newData = req.body;

    fs.readFile(DB_FILE, 'utf8', (err, data) => {
        if (err) return res.status(500).send("Error reading DB");
        
        let db;
        try {
            db = JSON.parse(data);
        } catch (e) {
            db = {};
        }
        
        db[section] = newData; // Update specific section

        fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), (err) => {
            if (err) return res.status(500).send("Error writing DB");
            res.json({ success: true, message: `Updated ${section}` });
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
