window.setSandboxedHtml = function (frame, html) {
    const policy = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src \'none\'; frame-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">';
    const source = (typeof html === 'string' ? html : '')
        .replace(/<meta\b[^>]*\bhttp-equiv\b[^>]*>/gi, '')
        .replace(/<base\b[^>]*>/gi, '')
        .replace(/<link\b[^>]*>/gi, '');
    frame.setAttribute('sandbox', '');
    frame.referrerPolicy = 'no-referrer';
    if (/<head\b[^>]*>/i.test(source)) {
        frame.srcdoc = source.replace(/(<head\b[^>]*>)/i, `$1${policy}`);
    } else if (/<html\b[^>]*>/i.test(source)) {
        frame.srcdoc = source.replace(/(<html\b[^>]*>)/i, `$1<head>${policy}</head>`);
    } else {
        frame.srcdoc = `${policy}${source}`;
    }
};

window.extractEscapedHtmlDocument = function (content) {
    const parsed = new DOMParser().parseFromString(content, 'text/html');
    const source = Array.from(parsed.body.children)
        .map((element) => element.innerText || element.textContent || '')
        .join('\n')
        .trim();
    return /^(?:<!doctype\s+html\b|<html\b)/i.test(source) ? source : '';
};
