'use strict';
(async () => {
  const status = document.getElementById('status');
  try {
    const manifestResponse = await fetch('./contract-manifest.json', {cache:'no-cache'});
    if (!manifestResponse.ok) throw new Error('Manifest unavailable');
    const domains = await manifestResponse.json();
    const requested = new URLSearchParams(location.search).get('domain');
    const domain = domains.find(d => d.id === requested) || domains[0];
    const select = document.getElementById('contract-domain');
    select.replaceChildren(...domains.map(d => {
      const option = document.createElement('option');
      option.value = d.id;
      option.textContent = d.label;
      return option;
    }));
    select.value = domain.id;
    select.addEventListener('change', () => {
      const url = new URL(location.href);
      url.search = new URLSearchParams({domain:select.value}).toString();
      url.hash = '';
      location.assign(url);
    });
    document.getElementById('openapi-download').href = './' + domain.openapi;
    document.getElementById('postman-download').href = './' + domain.postman;
    const res = await fetch('./' + domain.openapi, {cache:'no-cache'});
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
