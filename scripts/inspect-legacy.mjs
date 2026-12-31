const url = process.argv[2] || 'http://www.szlth.cn/index.php/industrytrends/2897.html';
const text = await (await fetch(url)).text();
console.log(text.slice(1500, 5000));
