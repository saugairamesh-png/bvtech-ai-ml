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
  console.log("Full Javascript length:", js.length);
  
  // Find where our custom components might be. Usually, they are in the last portion
  // of the file. Let's print the last 20000 characters of the JS to see if there is React code.
  const endSlice = js.slice(-50000);
  console.log("\nLast 50,000 chars length:", endSlice.length);
  
  // Let's write it to a temporary file in the workspace, so we can grep or read it.
  fs.writeFileSync('js_end.txt', endSlice);
  console.log("Wrote last 50,000 characters to js_end.txt");

  // Let me search for general terms in the entire file and see where they appear.
  // For example, finding matching JSX tag patterns like react jsx runtime calls (e.g., "jsxRuntime" or "_jsx" or "jsxs")
  // Let's find some occurrences of "jsx" in the file.
  const jsxCount = (js.match(/_jsx|jsxs/g) || []).length;
  console.log("Number of '_jsx' or 'jsxs' references:", jsxCount);

  // Let's look for mentions of some custom text or component names.
  // We can write a parser that extracts all sentences or labels inside _jsx or jsxs calls at the end.
  const textStrings: string[] = [];
  const stringRegex = /"([^"\\]|\\.)*"|'([^'\\]|\\.)*'|`([^`\\]|\\.)*`/g;
  let match;
  while ((match = stringRegex.exec(endSlice)) !== null) {
    const s = match[0];
    if (s.length > 8 && s.length < 200) {
      if (/^[a-zA-Z0-9\s.,!?'"()#@\-:;%&]+$/.test(s.slice(1, -1).trim())) {
        textStrings.push(s);
      }
    }
  }
  console.log("\nPotential user-defined strings in last 50,000 chars:");
  textStrings.slice(-100).forEach(s => console.log("  ", s));
}

main();
