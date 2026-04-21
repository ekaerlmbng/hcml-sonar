const Handlebars = require('handlebars');

exports.replace = (data, key) => {
    if (!data) return data;

    const stringData = String(data || '');

    const hbsTemplate = stringData.replace(/\$\{([^}]+)\}/g, (match, p1) => {
        return `{{{${p1.trim()}}}}`;
    });

    const template = Handlebars.compile(hbsTemplate);
    return template(key);
}