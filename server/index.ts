import express from 'express';
import cors from 'cors';
import { pool } from './db.ts';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Request logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// TEST ROUTE
app.get('/api/health', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({ status: 'OK', time: result.rows[0].now, message: 'Backend + DB are ready!' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ status: 'ERROR', message: 'Database connection failed', error: String(err) });
    }
});

// --- API ROUTES ---

// 1. GET Investments by Category
app.get('/api/investments/:category', async (req, res) => {
    const { category } = req.params;
    try {
        const assetsRes = await pool.query('SELECT * FROM assets WHERE category = $1', [category.toUpperCase()]);
        const historyRes = await pool.query('SELECT * FROM investment_history WHERE category = $1 ORDER BY created_at DESC LIMIT 50', [category.toUpperCase()]);

        // Transform snake_case to camelCase for frontend
        const assets = assetsRes.rows.map(row => ({
            id: row.id,
            name: row.name,
            symbol: row.symbol,
            quantity: parseFloat(row.quantity),
            avgPrice: parseFloat(row.avg_price),
            currentPrice: parseFloat(row.current_price),
            totalInvestment: parseFloat(row.total_investment || 0)
        }));

        const history = historyRes.rows.map(row => ({
            id: row.id,
            date: row.created_at, // Use created_at as the primary date field
            createdAt: row.created_at, // Keep for backwards compatibility
            totalUSD: parseFloat(row.total_usd),
            details: row.details,
            purchasePrices: row.purchase_prices || {},
            purchaseQuantities: row.purchase_quantities || {} // Add purchase quantities
        }));

        res.json({ assets, history });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch data' });
    }
});

// 2. POST New Investment (Transactional: Update Assets + Add History)
app.post('/api/investments', async (req, res) => {
    console.log('[POST /api/investments] Request Body:', JSON.stringify(req.body, null, 2));
    const { category, totalUSD, allocation, date, purchasePrices, purchaseQuantities } = req.body;
    // allocation: { [symbol]: percent }
    // purchasePrices: { [symbol]: price } - optional
    // purchaseQuantities: { [symbol]: qty } - optional

    if (!category || !totalUSD || !allocation) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // A. Insert History
        const detailsStr = Object.entries(allocation)
            .filter(([_, pct]: any) => pct > 0)
            .map(([sym, pct]: any) => `${sym} ${(pct * 100).toFixed(0)}%`)
            .join(', ');

        const historyQuery = `
            INSERT INTO investment_history (category, total_usd, details, date, purchase_prices, purchase_quantities)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;
        const historyRes = await client.query(historyQuery, [
            category,
            totalUSD,
            detailsStr,
            date || new Date(),
            JSON.stringify(purchasePrices || {}),
            JSON.stringify(purchaseQuantities || {})
        ]);

        // B. Update/Upsert Assets
        for (const [symbol, pct] of Object.entries(allocation)) {
            const percent = pct as number;
            if (percent <= 0) continue;

            const amountUSD = totalUSD * percent;

            // Get current asset state
            const currentRes = await client.query('SELECT * FROM assets WHERE category = $1 AND symbol = $2', [category, symbol]);
            let asset = currentRes.rows[0];

            if (!asset) {
                // If new, assume current price is needed (frontend should send it, or we default to 1/0 and fix later)
                // For MVP, we insert with 0 price if not found, logic needs improvement with real price feed
                await client.query(`
                    INSERT INTO assets (category, symbol, name, quantity, avg_price, current_price)
                    VALUES ($1, $2, $2, 0, 0, 0)
                `, [category, symbol]);
                asset = { quantity: 0, avg_price: 0, current_price: 0 };
            }

            // Calculate new Weighted Avg
            // If current_price is 0, we can't buy quantity. Fallback to 1 to avoid NaN or logic break? 
            // Better: Frontend should ensure assets exist or we handle price separately.
            // Simplified logic: Just track USD invested if price unknown? No, we need quantity.
            // Assumption: Asset has a valid current_price > 0 to calculate quantity bought.

            // Re-fetch in case we just inserted
            const updatedRes = await client.query('SELECT * FROM assets WHERE category = $1 AND symbol = $2', [category, symbol]);
            asset = updatedRes.rows[0];

            // Priority for price: 1. Purchase price from request, 2. Current market price from DB, 3. Fallback 1
            const effectivePrice = Number(purchasePrices?.[symbol]) > 0
                ? Number(purchasePrices[symbol])
                : (Number(asset.current_price) > 0 ? Number(asset.current_price) : 1);

            const qtyBought = (purchaseQuantities && purchaseQuantities[symbol])
                ? Number(purchaseQuantities[symbol])
                : (amountUSD / effectivePrice);

            const totalCostOld = Number(asset.quantity) * Number(asset.avg_price);
            const totalCostNew = totalCostOld + amountUSD;
            const totalQtyNew = Number(asset.quantity) + qtyBought;
            const newAvgPrice = totalQtyNew > 0 ? totalCostNew / totalQtyNew : 0;

            const totalInvestmentNew = Number(asset.total_investment || 0) + amountUSD;

            await client.query(`
                UPDATE assets 
                SET quantity = $1, avg_price = $2, total_investment = $4, updated_at = NOW()
                WHERE id = $3
            `, [totalQtyNew, newAvgPrice, asset.id, totalInvestmentNew]);
        }

        await client.query('COMMIT');
        res.json({ success: true, history: historyRes.rows[0] });

    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: 'Transaction failed' });
    } finally {
        client.release();
    }
});

// 2.5 POST Create New Asset (Manual Add)
app.post('/api/assets', async (req, res) => {
    const { category, symbol, name } = req.body;
    console.log(`[POST /api/assets] Creating asset: ${symbol} in ${category}`);
    try {
        const result = await pool.query(`
            INSERT INTO assets (category, symbol, name, quantity, avg_price, current_price)
            VALUES ($1, $2, $3, 0, 0, 0)
            RETURNING *
        `, [category, symbol, name || symbol]);
        res.json(result.rows[0]);
    } catch (err) {
        console.error('[POST /api/assets] Error:', err);
        res.status(500).json({ error: 'Asset creation failed', details: String(err) });
    }
});

// 3. PUT Update Asset Manually (Edit Base)
app.put('/api/assets/:id', async (req, res) => {
    const { id } = req.params;
    const { quantity, current_price, total_investment } = req.body;
    console.log(`[PUT /api/assets/${id}] Updating: quantity=${quantity}, price=${current_price}, investment=${total_investment}`);

    try {
        const result = await pool.query(`
            UPDATE assets 
            SET quantity = COALESCE($1, quantity), 
                current_price = COALESCE($2, current_price),
                total_investment = COALESCE($4, total_investment),
                updated_at = NOW()
            WHERE id = $3
            RETURNING *
        `, [quantity, current_price, id, total_investment]);

        if (result.rowCount === 0) {
            console.warn(`[PUT /api/assets/${id}] Asset not found`);
            res.status(404).json({ error: 'Asset not found' });
            return;
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(`[PUT /api/assets/${id}] Error:`, err);
        res.status(500).json({ error: 'Update failed', details: String(err) });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
