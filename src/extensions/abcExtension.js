import extensionSvc from '../services/extensionSvc';

const render = (elt, renderAbc) => {
  const content = elt.textContent;
  // Create a div element
  const divElt = document.createElement('div');
  divElt.className = 'abc-notation-block';
  // Replace the pre element with the div
  elt.parentNode.parentNode.replaceChild(divElt, elt.parentNode);
  renderAbc(divElt, content, {});
};

extensionSvc.onGetOptions((options, properties) => {
  options.abc = properties.extensions.abc.enabled;
});

extensionSvc.onSectionPreview((elt) => {
  const notationElts = elt.querySelectorAll('.prism.language-abc');
  if (!notationElts.length) {
    return;
  }
  // Load the notation renderer only when a section actually contains notation
  require.ensure(['abcjs/src/api/abc_tunebook_svg'], () => {
    const renderAbc = require('abcjs/src/api/abc_tunebook_svg').default; // eslint-disable-line global-require
    notationElts.cl_each(notationElt => render(notationElt, renderAbc));
  }, 'abc-notation');
});
