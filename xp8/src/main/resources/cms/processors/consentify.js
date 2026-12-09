var consentify = require('/lib/consentify');

exports.responseProcessor = function (req, res) {
    return consentify.process(req, res);
};
