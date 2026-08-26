import markdownItMath from './libs/markdownItMath';
import extensionSvc from '../services/extensionSvc';

extensionSvc.onGetOptions((options, properties) => {
  options.math = properties.extensions.katex.enabled;
});

extensionSvc.onInitConverter(2, (markdown, options) => {
  if (options.math) {
    markdown.use(markdownItMath);
    markdown.renderer.rules.inline_math = (tokens, idx) =>
      `<span class="katex--inline">${markdown.utils.escapeHtml(tokens[idx].content)}</span>`;
    markdown.renderer.rules.display_math = (tokens, idx) =>
      `<span class="katex--display">${markdown.utils.escapeHtml(tokens[idx].content)}</span>`;
  }
});

extensionSvc.onSectionPreview((elt) => {
  const inlineElts = elt.querySelectorAll('.katex--inline');
  const displayElts = elt.querySelectorAll('.katex--display');
  if (!inlineElts.length && !displayElts.length) {
    return;
  }
  // Load the math renderer and its stylesheet only when a section contains math
  require.ensure(['katex', 'katex/dist/katex.css'], () => {
    const katex = require('katex'); // eslint-disable-line global-require
    require('katex/dist/katex.css'); // eslint-disable-line global-require
    const highlighter = displayMode => (katexElt) => {
      if (!katexElt.highlighted) {
        try {
          katex.render(katexElt.textContent, katexElt, { displayMode });
        } catch (e) {
          katexElt.textContent = `${e.message}`;
        }
      }
      katexElt.highlighted = true;
    };
    inlineElts.cl_each(highlighter(false));
    displayElts.cl_each(highlighter(true));
  }, 'katex');
});
