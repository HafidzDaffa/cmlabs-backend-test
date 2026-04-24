const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const fs = require('fs');
const path = require('path');

// Add stealth plugin to bypass anti-bot detections
puppeteer.use(StealthPlugin());

const RESULTS_DIR = path.join(__dirname, '../../crawl-results');

// Ensure crawl-results directory exists
if (!fs.existsSync(RESULTS_DIR)) {
    fs.mkdirSync(RESULTS_DIR, { recursive: true });
}

/**
 * Crawl a single URL and save to a local HTML file
 * @param {string} targetUrl 
 * @returns {Array<string>} Array containing the saved file path
 */
async function crawlUrl(targetUrl) {
    let browser = null;
    try {
        // Launch headless browser
        browser = await puppeteer.launch({
            headless: "new",
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-accelerated-2d-canvas',
                '--disable-gpu'
            ]
        });

        const page = await browser.newPage();

        // Set a common viewport
        await page.setViewport({ width: 1920, height: 1080 });

        // Set realistic User-Agent just in case
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        console.log(`Navigating to ${targetUrl}...`);

        // Wait until there are no more than 0 network connections for at least 500 ms.
        // This is crucial for SPA and PWA where hydration and initial API calls happen after DCL.
        await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 60000 });

        // Optional: wait a bit more for any dynamic rendering or fading animations
        await new Promise(resolve => setTimeout(resolve, 3000));

        // Get the full HTML content
        const htmlContent = await page.content();

        // Determine filename from hostname
        let urlObj;
        try {
            urlObj = new URL(targetUrl);
        } catch (e) {
            targetUrl = targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`;
            urlObj = new URL(targetUrl);
        }

        // Replace non-alphanumeric characters with hyphens to be safe, but keep basic domain name
        const domainName = urlObj.hostname.replace(/^www\./, '');
        let fileName = `${domainName}.html`;
        let filePath = path.join(RESULTS_DIR, fileName);

        // Save to file
        fs.writeFileSync(filePath, htmlContent, 'utf-8');
        console.log(`Saved ${targetUrl} HTML to ${filePath}`);

        return [filePath];
    } catch (error) {
        console.error(`Failed to crawl ${targetUrl}:`, error);
        throw error;
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

/**
 * Crawl multiple URLs sequentially
 * @param {Array<string>} urls 
 */
async function crawlBatch(urls) {
    const filePaths = [];
    for (const url of urls) {
        try {
            const result = await crawlUrl(url);
            filePaths.push(...result);
        } catch (e) {
            console.error(`Skipping ${url} due to error`);
        }
    }
    return filePaths;
}

/**
 * Get list of files in results directory
 */
function getResults() {
    if (!fs.existsSync(RESULTS_DIR)) return [];
    const files = fs.readdirSync(RESULTS_DIR);
    return files
        .filter(file => file.endsWith('.html'))
        .map(file => ({
            name: file,
            path: path.join(RESULTS_DIR, file),
            size: fs.statSync(path.join(RESULTS_DIR, file)).size
        }));
}

module.exports = {
    crawlUrl,
    crawlBatch,
    getResults
};
