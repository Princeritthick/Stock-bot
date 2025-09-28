const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const schedule = require('node-schedule');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());

let latestNews = "No news scraped yet.";

async function scrapeNews(url, selector) {
    try {
        const response = await axios.get(url);
        const html = response.data;
        const $ = cheerio.load(html);
        const newsElement = $(selector).first(); // Adjust selector as needed
        return newsElement ? newsElement.text().trim() : null;
    } catch (error) {
        console.error(`Error scraping ${url}:`, error);
        return null;
    }
}

async function getIndianStockMarketUpdate() {
    // Example: Scraping from a financial news site
    const news = await scrapeNews('https://www.moneycontrol.com/', '.topnews_widget ul li a');
    return news || "Could not fetch Indian Stock Market Update.";
}

async function getGovernmentPolicyNews() {
    const news = await scrapeNews('https://www.livemint.com/', '.headline');
    return news || "Could not fetch Government Policy News.";
}

async function getCompanyListingsIPOs() {
    const news = await scrapeNews('https://www.sebi.gov.in/', '.press-release a');
    return news || "Could not fetch Company Listings & IPOs.";
}

async function getEquityTopGainersLosers() {
    const news = await scrapeNews('https://www.nseindia.com/', '#equityGainerLoser a');
    return news || "Could not fetch Equity Top Gainers/Losers.";
}

async function getIndexUpdates() {
    const news = await scrapeNews('https://www.bseindia.com/', '.indices-data a');
    return news || "Could not fetch Index Updates.";
}

async function getCommodityMarketNews() {
    const news = await scrapeNews('https://economictimes.indiatimes.com/markets/commodities', '.newsItem');
    return news || "Could not fetch Commodity Market News.";
}

async function getPreciousMetalRates() {
    const news = await scrapeNews('https://www.goodreturns.in/gold-rates/', '.gold_price_box h3');
    return news || "Could not fetch Precious Metal Rates.";
}

async function getElectionNews() {
    const news = await scrapeNews('https://www.ndtv.com/elections', '.news_Itm');
    return news || "Could not fetch Election News.";
}

async function getExamNotifications() {
    const news = await scrapeNews('https://www.indiatoday.in/education-today', '.view-content li a');
    return news || "Could not fetch Exam Notifications.";
}

async function getSportsNews() {
    const news = await scrapeNews('https://indianexpress.com/section/sports/', '.title a');
    return news || "Could not fetch Sports News.";
}

async function getBusinessBytes() {
    const news = await scrapeNews('https://www.businesstoday.in/', '.bt_latestnews_con li a');
    return news || "Could not fetch Business Bytes.";
}

async function getMarketClosingReportMorning() {
    const news = await scrapeNews('https://www.moneycontrol.com/news/market-outlook/', '.article_title a');
    return news || "Could not fetch Morning Market Closing Report.";
}

async function getEveningMarketUpdate() {
    const news = await scrapeNews('https://www.cnbc.com/world-markets/', '.LatestNews-headline');
    return news || "Could not fetch Evening Market Update.";
}

async function getGlobalMarketNews() {
    const news = await scrapeNews('https://www.reuters.com/markets/', '.module-content a');
    return news || "Could not fetch Global Market News.";
}

async function getCurrencyUpdates() {
    const news = await scrapeNews('https://www.xe.com/currencyconverter/', '.uccResultUnit');
    return news || "Could not fetch Currency Updates.";
}

async function getTomorrowsMarketOutlook() {
    const news = await scrapeNews('https://www.moneycontrol.com/news/market-outlook/', '.article_title a');
    return news || "Could not fetch Tomorrow's Market Outlook.";
}

async function getAsianMarketPreOpen() {
    const news = await scrapeNews('https://asia.nikkei.com/', '.m-headline__link');
    return news || "Could not fetch Asian Market Pre-Open news.";
}

async function getEconomicIndicatorReleases() {
    const news = await scrapeNews('https://tradingeconomics.com/', '.list-group-item-heading a');
    return news || "Could not fetch Economic Indicator Releases.";
}

async function getMarketOpeningReport() {
    const news = await scrapeNews('https://www.livemint.com/market', '.headline');
    return news || "Could not fetch Market Opening Report.";
}

const scrapingFunctions = {
    7: getIndianStockMarketUpdate,
    8: getGovernmentPolicyNews,
    9: getCompanyListingsIPOs,
    10: getEquityTopGainersLosers,
    11: getIndexUpdates,
    12: getCommodityMarketNews,
    13: getPreciousMetalRates,
    14: getElectionNews,
    15: getExamNotifications,
    16: getSportsNews,
    17: getBusinessBytes,
    18: getMarketClosingReportMorning,
    20: getEveningMarketUpdate,
    21: getGlobalMarketNews,
    22: getCurrencyUpdates,
    23: getTomorrowsMarketOutlook,
    5: getAsianMarketPreOpen,
    6: getEconomicIndicatorReleases
};

function getCurrentHourMumbai() {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const mumbaiTime = new Date(utc + (3600000 * 5.5));
    return mumbaiTime.getHours();
}

async function performScheduledScraping() {
    const currentHour = getCurrentHourMumbai();
    console.log(`Current Mumbai hour: ${currentHour}`);

    if (scrapingFunctions[currentHour]) {
        console.log(`Scraping for hour: ${currentHour}`);
        latestNews = await scrapingFunctions[currentHour]();
        console.log("Scraped news:", latestNews ? latestNews.substring(0, 100) + '...' : 'No news');
    } else if (currentHour === 7) {
        console.log("Scraping for Market Opening Report");
        latestNews = await getMarketOpeningReport();
    }
}

// Schedule the scraping tasks
const rule = new schedule.RecurrenceRule();
rule.minute = 0; // Run at the beginning of each hour

schedule.scheduleJob(rule, async () => {
    await performScheduledScraping();
});

// Initial scraping when the server starts
performScheduledScraping();

// API endpoint to get the latest news
app.get('/api/latest-news', (req, res) => {
    res.json({ news: latestNews });
});

app.listen(PORT, () => {
    console.log(`Server listening at http://localhost:${PORT}`);
});
