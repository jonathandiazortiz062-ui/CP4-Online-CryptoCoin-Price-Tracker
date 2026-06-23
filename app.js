import express from 'express';
import bodyParser from 'body-parser';
import axios from 'axios';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

const coinData = {};

const formatUSD = (v) => {
    if (v === null || v === undefined) return null;
    const n = Number(v);
    if (Number.isNaN(n)) return null;
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n);
};

const formatPercent = (v) => {
    if (v === null || v === undefined) return null;
    const n = Number(v);
    if (Number.isNaN(n)) return null;
    return `${n.toFixed(2)}%`;
};

app.get('/', (req, res) => {
    const coinName = ""; // Default coin name for the home page
    res.render('index.ejs', { coinData, coinName, error: null });
});

app.get('/:name', async (req, res) => {
    const coinName = req.params.name;
    let errorMessage = "";
    try {
        const simpleResp = await axios.get('https://api.coingecko.com/api/v3/simple/price', {
            params: {
                ids: coinName,
                vs_currencies: 'usd',
                include_market_cap: true,
                include_24hr_vol: true,
                include_24hr_change: true,
                include_last_updated_at: true,
                precision: 2
            }
        });
            const coinInfo = simpleResp.data[coinName];
            coinData[coinName] = {
                displayName: coinName.charAt(0).toUpperCase() + coinName.slice(1),
                image: `/coin-icons/${coinName}.png`,
                current_price: coinInfo?.usd ?? null,
                market_cap: formatUSD(coinInfo?.usd_market_cap ?? null),
                total_volume_24h: formatUSD(coinInfo?.usd_24h_vol ?? null),
                price_change_percentage_24h: formatPercent(coinInfo?.usd_24h_change ?? null),
                last_updated: coinInfo?.last_updated_at ?? null
            };
        res.render('index.ejs', { coinData, coinName, error: errorMessage });
    } catch (error) {
        errorMessage = error.message;
        console.error(`Error fetching data for ${coinName}:`, errorMessage);
        res.render('index.ejs', { coinData: null, coinName: null, error: `Error fetching data for ${coinName}. Please try again later.` });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});