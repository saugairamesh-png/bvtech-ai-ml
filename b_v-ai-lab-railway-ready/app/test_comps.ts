import fs from 'fs';

function main() {
  const content = fs.readFileSync('js_end.txt', 'utf8');
  const names = ["aAe", "Die", "vwe", "gwe", "xwe", "bwe", "eAe"];
  
  names.forEach(name => {
    // find all occurrences of name and see if they look like assignment
    let pos = -1;
    while ((pos = content.indexOf(name, pos + 1)) !== -1) {
      // Print 50 chars before and after
      const before = content.slice(Math.max(0, pos - 30), pos);
      const after = content.slice(pos, Math.min(content.length, pos + 100));
      console.log(`Pos ${pos} of '${name}': ...${before}[${name}]${after}...`);
    }
    console.log("=".repeat(50));
  });
}

main();
