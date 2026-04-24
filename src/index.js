const express = require('express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const { crawlUrl, crawlBatch, getResults } = require('./services/crawler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Web Crawler API',
      version: '1.0.0',
      description: 'API for crawling SPA, SSR, and PWA websites using Express and Puppeteer',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
  },
  apis: ['./src/index.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @swagger
 * /api/crawl:
 *   post:
 *     summary: Crawls a specific URL and saves it as an HTML file
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               url:
 *                 type: string
 *                 example: https://cmlabs.co
 *     responses:
 *       200:
 *         description: Successfully crawled the url
 *       500:
 *         description: Server Error
 */
app.post('/api/crawl', async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'URL is required in the body: { "url": "https://example.com" }' });
  }

  try {
    const resultPaths = await crawlUrl(url);
    res.json({ success: true, files: resultPaths });
  } catch (error) {
    console.error(`Error crawling ${url}:`, error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/crawl/batch:
 *   get:
 *     summary: Triggers crawling for the predefined batch target websites (cmlabs.co, sequence.day, banyumax.id)
 *     responses:
 *       200:
 *         description: Batch crawl started successfully
 */
app.get('/api/crawl/batch', async (req, res) => {
  try {
    const targets = [
      'https://cmlabs.co',
      'https://sequence.day',
      'https://banyumax.id'
    ];

    // We start the batch asynchronously and return immediately 
    // to prevent timeout if it takes too long.
    crawlBatch(targets).catch(err => console.error('Batch crawl failed:', err));

    res.json({ success: true, message: 'Batch crawl started for cmlabs.co, sequence.day, and banyumax.id' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/results:
 *   get:
 *     summary: List all crawled HTML files
 *     responses:
 *       200:
 *         description: Array of crawled file objects
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 files:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       path:
 *                         type: string
 *                       size:
 *                         type: integer
 */
app.get('/api/results', (req, res) => {
  try {
    const results = getResults();
    res.json({ success: true, files: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
