// Common to the release script and the in-game studio. Only the immutable
// layout, stylesheet and already bundled game are copied into the output.
// The live document contains the player's progress and must never be cloned.
const inert = data => JSON.stringify(data).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
export function printParts(layout,style,core,edition={}){
  const headEnd=layout.indexOf('</head>');
  const bodyEnd=layout.lastIndexOf('</body>');
  if(headEnd<0||bodyEnd<headEnd||!core||!style)throw Error('Incomplete game template');
  let head=layout.slice(0,headEnd);
  if(edition?.config?.title){
     const {title,subtitle}=edition.config;
     head=head.replace(/<title>.*?<\/title>/,()=>'<title>'+title+' 07 · '+subtitle+'</title>');
  }
  return [
    head,'<style id="type07">',style,'</style>',layout.slice(headEnd,bodyEnd),
    '<script type="application/json" id="layout07">',inert(layout),'</script>\n',
    '<script type="application/json" id="edition07">',inert(edition),'</script>\n',
    '<script id="core07">',core,'</script>',layout.slice(bodyEnd)
  ];
}
export function printGame(edition){
  const source=id=>document.getElementById(id).textContent;
  return new Blob(printParts(JSON.parse(source('layout07')),source('type07'),source('core07'),edition),{type:'text/html;charset=utf-8'});
}
