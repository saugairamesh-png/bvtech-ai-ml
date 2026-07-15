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
  console.log("Full Javascript parsed.");

  const x4e = js.slice(1564451, 1585835);
  const z4e = js.slice(1585835, 1592211);
  const j4e = js.slice(1592211, 1598652);

  fs.writeFileSync('source_X4e_raw.js', x4e);
  fs.writeFileSync('source_Z4e_raw.js', z4e);
  fs.writeFileSync('source_J4e_raw.js', j4e);

  console.log(`Wrote source_X4e_raw.js (${x4e.length} bytes)`);
  console.log(`Wrote source_Z4e_raw.js (${z4e.length} bytes)`);
  console.log(`Wrote source_J4e_raw.js (${j4e.length} bytes)`);
}

main();
