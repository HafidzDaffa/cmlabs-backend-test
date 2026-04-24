const express = require('express');
const { crawlUrl, crawlBatch, getResults } = require('./services/crawler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Main crawler endpoint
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

// Batch crawler endpoint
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

// List results endpoint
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
