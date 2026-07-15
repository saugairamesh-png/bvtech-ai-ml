import https from 'https';
import fs from 'fs';

function fetchUrl(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => { resolve(data); });
    }).on('error', (err) => { reject(err); });
  });
}

async function main() {
  const url = "https://agent-6a102bea639ec8fa022bae7a--machinele.netlify.app/assets/index-C90pTXnq.js";
  const js = await fetchUrl(url);
  console.log("Downloaded full JS bundle. Slicing...");

  const slices = [
    { name: "Die_upload", start: 700900, end: 1115350 },
    { name: "vwe_analysis", start: 1115350, end: 1125650 },
    { name: "gwe_category", start: 1125650, end: 1131000 },
    { name: "xwe_model", start: 1131000, end: 1134800 },
    { name: "bwe_execution", start: 1134800, end: 1604500 },
    { name: "eAe_results", start: 1604500, end: 1620450 },
    { name: "aAe_landing", start: 1620450, end: 1626000 },
    { name: "iAe_app", start: 1626000, end: js.length }
  ];

  slices.forEach(s => {
    const chunk = js.slice(s.start, s.end);
    const fileName = `source_${s.name}.js`;
    fs.writeFileSync(fileName, chunk);
    console.log(`Wrote ${chunk.length} chars to ${fileName}`);
  });
  console.log("Slicing complete!");
}

main();
