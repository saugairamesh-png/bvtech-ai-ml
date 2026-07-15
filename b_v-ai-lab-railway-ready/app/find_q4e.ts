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

  const keyword = "Q4e=";
  const index = js.indexOf(keyword);
  console.log(`Searching for '${keyword}':`, index);
  if (index !== -1) {
    // Write a portion around Q4e to a file so we can view it
    const start = Math.max(0, index - 1000);
    const end = Math.min(js.length, index + 35000);
    fs.writeFileSync('source_Q4e.js', js.slice(start, end));
    console.log("Wrote 36KB around Q4e to source_Q4e.js");
  }
}

main();
