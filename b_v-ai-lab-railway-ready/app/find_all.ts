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

  const names = ["Die", "vwe", "gwe", "xwe", "bwe", "eAe", "aAe"];
  
  names.forEach(name => {
    let pos = -1;
    let occurrences: number[] = [];
    while ((pos = js.indexOf(name, pos + 1)) !== -1) {
      occurrences.push(pos);
    }
    console.log(`'${name}' found ${occurrences.length} times.`);
    
    // Let's analyze occurrences to see where the assignment is.
    // Usually assignment is like "Die=" or "Die =" or "Die=e=>"
    occurrences.forEach(idx => {
      const before = js.slice(Math.max(0, idx - 40), idx);
      const after = js.slice(idx, Math.min(js.length, idx + 80));
      // if it has an assignment or function declaration near it, save and output is
      if (after.includes('=') || before.includes('const') || before.includes('function') || after.includes('=>') || before.includes('let')) {
        console.log(`  Potential assignment at index ${idx}:`);
        console.log(`    ...${before}[${name}]${after}...`);
      }
    });
    console.log("-".repeat(60));
  });
}

main();
