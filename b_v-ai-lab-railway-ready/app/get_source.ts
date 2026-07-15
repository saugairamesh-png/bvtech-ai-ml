import https from 'https';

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
  try {
    console.log("Fetching index HTML...");
    const html = await fetchUrl("https://agent-6a102bea639ec8fa022bae7a--machinele.netlify.app/");
    console.log("HTML contents length:", html.length);
    
    // Find script tags
    const scriptRegex = /src="([^"]+)"/g;
    let match;
    const scripts: string[] = [];
    while ((match = scriptRegex.exec(html)) !== null) {
      scripts.push(match[1]);
    }
    console.log("Found scripts in HTML:", scripts);

    // Let's also find stylesheet links
    const styleRegex = /href="([^"]+\.css)"/g;
    const styles: string[] = [];
    while ((match = styleRegex.exec(html)) !== null) {
      styles.push(match[1]);
    }
    console.log("Found stylesheets in HTML:", styles);

    // Download the first script if available
    if (scripts.length > 0) {
      const scriptPath = scripts[0];
      const scriptUrl = scriptPath.startsWith('http') 
        ? scriptPath 
        : `https://agent-6a102bea639ec8fa022bae7a--machinele.netlify.app${scriptPath.startsWith('/') ? '' : '/'}${scriptPath}`;
      
      console.log(`Fetching script: ${scriptUrl}`);
      const jsContent = await fetchUrl(scriptUrl);
      console.log(`Downloaded script size: ${jsContent.length} bytes`);

      // Let's analyze strings in the script
      // Look for JSX-like or common display strings
      // We can look for double/single quoted strings, or template literals that are text, 
      // or button labels, headings etc.
      // E.g., strings of length 5-100 containing normal text.
      const stringRegex = /"([^"\\]|\\.)*"|'([^'\\]|\\.)*'|`([^`\\]|\\.)*`/g;
      const uniqueStrings = new Set<string>();
      let strMatch;
      let count = 0;
      while ((strMatch = stringRegex.exec(jsContent)) !== null && count < 20000) {
        const s = strMatch[0];
        // filter noise (like tailwind classes, small tokens, SVG paths, regex, etc.)
        if (s.length > 10 && s.length < 500) {
          // Check if it looks like human readable English
          if (/^[a-zA-Z0-9\s.,!?'"()#@\-:;%&]+$/.test(s.slice(1, -1).trim())) {
            uniqueStrings.add(s.trim());
          }
        }
        count++;
      }

      console.log("\n--- EXTRACED STRINGS FROM JS ---");
      const list = Array.from(uniqueStrings);
      list.sort((a, b) => b.length - a.length);
      console.log(`Found ${list.length} potential text strings. Showing top 100:`);
      list.slice(0, 100).forEach(s => console.log("  ", s));

      // Let's save a substantial part of these strings to help us recreate it
      console.log("\n--- SEARCHING FOR CORE LOGIC KEYWORDS ---");
      const keywords = [
        "const ", "state", "click", "effect", "handle", "predict", "train", "model", 
        "classify", "canvas", "input", "button", "chart", "graph", "dataset", "learning",
        "game", "play", "score", "level", "board", "svg", "path", "api", "gemini"
      ];
      keywords.forEach(kw => {
        const occurrences = (jsContent.match(new RegExp(kw, 'gi')) || []).length;
        console.log(`Keyword '${kw}' count:`, occurrences);
      });
    }

    if (styles.length > 0) {
      const stylePath = styles[0];
      const styleUrl = stylePath.startsWith('http')
        ? stylePath
        : `https://agent-6a102bea639ec8fa022bae7a--machinele.netlify.app${stylePath.startsWith('/') ? '' : '/'}${stylePath}`;
      console.log(`Fetching style: ${styleUrl}`);
      const cssContent = await fetchUrl(styleUrl);
      console.log(`CSS length: ${cssContent.length}`);
    }

  } catch (err: any) {
    console.error("Error running script:", err.message);
  }
}

main();
