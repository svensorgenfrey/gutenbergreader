const epubEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function makeEpub(book,chapters){
 const enc=new TextEncoder(),files=[];
 const add=(name,content)=>files.push([enc.encode(name),enc.encode(content)]);
 add('mimetype','application/epub+zip');
 add('META-INF/container.xml','<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
 const manifest=[],spine=[],nav=[];
 chapters.forEach((ch,i)=>{
  const name='chapter'+(i+1)+'.xhtml';
  add('OEBPS/'+name,'<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>'+epubEscape(book.title)+'</title></head><body>'+ch.paragraphs.map(p=>'<p>'+epubEscape(p)+'</p>').join('')+'</body></html>');
  manifest.push('<item id="c'+i+'" href="'+name+'" media-type="application/xhtml+xml"/>');
  spine.push('<itemref idref="c'+i+'"/>');nav.push('<li><a href="'+name+'">Kapitel '+ch.chapter+'</a></li>');
 });
 add('OEBPS/nav.xhtml','<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Inhalt</title></head><body><nav epub:type="toc"><ol>'+nav.join('')+'</ol></nav></body></html>');
 add('OEBPS/content.opf','<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">https://projekt-gutenberg.org'+epubEscape(book.path)+'</dc:identifier><dc:title>'+epubEscape(book.title)+'</dc:title><dc:creator>'+epubEscape(book.author)+'</dc:creator><dc:language>de</dc:language><meta property="dcterms:modified">2026-01-01T00:00:00Z</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>'+manifest.join('')+'</manifest><spine>'+spine.join('')+'</spine></package>');
 const table=Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
 const crc=b=>{let c=0xffffffff;for(const x of b)c=table[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0;};
 const local=[],central=[];let offset=0,centralSize=0;
 function header(n){const a=new Uint8Array(n),v=new DataView(a.buffer);return [a,(p,x)=>v.setUint16(p,x,true),(p,x)=>v.setUint32(p,x,true)];}
 for(const [name,data] of files){
  const sum=crc(data),[h,s,l]=header(30);l(0,0x04034b50);s(4,20);s(6,0x800);l(14,sum);l(18,data.length);l(22,data.length);s(26,name.length);
  const [c,cs,cl]=header(46);cl(0,0x02014b50);cs(4,20);cs(6,20);cs(8,0x800);cl(16,sum);cl(20,data.length);cl(24,data.length);cs(28,name.length);cl(42,offset);
  local.push(h,name,data);central.push(c,name);offset+=h.length+name.length+data.length;centralSize+=c.length+name.length;
 }
 const [end,s,l]=header(22);l(0,0x06054b50);s(8,files.length);s(10,files.length);l(12,centralSize);l(16,offset);
 return new Blob([...local,...central,end],{type:'application/epub+zip'});
}
