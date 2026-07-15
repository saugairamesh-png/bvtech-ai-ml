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
  console.log("Full JS length:", js.length);

  const keywords = ["Z4e", "J4e", "X4e"];
  keywords.forEach(kw => {
    let pos = -1;
    let occurrences: number[] = [];
    while ((pos = js.indexOf(kw, pos + 1)) !== -1) {
      occurrences.push(pos);
    }
    console.log(`Keyword '${kw}' found ${occurrences.length} times:`, occurrences);
    occurrences.forEach(idx => {
      console.log(`  Snippet around index ${idx}:`);
      console.log(`    ...${js.slice(idx - 60, idx + 120)}...`);
    });
    console.log("-".repeat(50));
  });
}

main();
