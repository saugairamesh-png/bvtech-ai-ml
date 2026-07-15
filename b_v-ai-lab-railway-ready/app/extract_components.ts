import fs from 'fs';

function main() {
  const content = fs.readFileSync('js_end.txt', 'utf8');
  console.log("js_end.txt loaded length:", content.length);

  // We want to find the React functions. In compiled Vite JS, react components look like:
  // function App() { ... } or function ComponentName(...) { ... } or const App = () => { ... }
  // Let's search for "SMS AI Lab" and find its offset, then print 15,000 characters before and 35000 characters after that offset.
  const keyword = "SMS AI Lab";
  const index = content.indexOf(keyword);
  if (index === -1) {
    console.log("Keyword not found!");
    return;
  }
  console.log("Keyword found at index:", index);
  
  const start = Math.max(0, index - 15000);
  const end = Math.min(content.length, index + 35000);
  
  const block = content.slice(start, end);
  fs.writeFileSync('extracted_core_logic.js', block);
  console.log(`Wrote extracted block around keyword (length ${block.length}) to extracted_core_logic.js`);
}

main();
