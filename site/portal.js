'use strict';
(async () => {
  const status = document.getElementById('status');
  try {
    const res = await fetch('./openapi/sprint-01.json', {cache:'no-cache'});
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const spec = await res.json();
    const methods = new Set(['get','post','put','patch','delete','head','options','trace']);
    const total = Object.values(spec.paths).reduce((n,p)=>n+Object.keys(p).filter(k=>methods.has(k)).length,0);
    document.getElementById('version').textContent = 'v' + spec.info.version;
    document.getElementById('operations').textContent = total + ' endpoint';
    if (typeof SwaggerUIBundle !== 'function') throw new Error('Swagger UI tidak tersedia');
    SwaggerUIBundle({
      spec,
      dom_id:'#swagger-ui',
      deepLinking:true,
      filter:true,
      docExpansion:'none',
      defaultModelsExpandDepth:1,
      displayOperationId:true,
      supportedSubmitMethods:[],
      tryItOutEnabled:false,
      persistAuthorization:false,
      validatorUrl:null,
      queryConfigEnabled:false,
      showExtensions:true,
      layout:'BaseLayout',
      presets:[SwaggerUIBundle.presets.apis]
    });
    status.hidden = true;
  } catch(e) {
    status.textContent = 'Dokumentasi belum dapat dimuat. Unduh OpenAPI melalui tautan di atas.';
  }
})();
