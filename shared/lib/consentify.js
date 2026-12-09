/**
 * Adds the Consentify script to a page response.
 *
 * Shared by the XP 7 and XP 8 builds, so it is written in plain ES5.
 */
var portal = require('/lib/xp/portal');

var GATEWAY_URL = 'https://www.consentify.app/api/gateway';

function toArray(value) {
    if (value === undefined || value === null) {
        return [];
    }
    return Array.isArray(value) ? value : [value];
}

/**
 * The same tag the Consentify dashboard hands out, so an Enonic site behaves
 * like a hand-installed one. encodeURIComponent leaves nothing that can break
 * out of the attribute.
 */
function scriptTag(token) {
    return '<script async src="' + GATEWAY_URL + '?token=' + encodeURIComponent(token) + '"></script>';
}

/**
 * Returns the response with the script tag as the first thing in <head>, or
 * the response untouched when there is nothing to print: the page is shown
 * inside Content Studio (preview, edit, inline), or the site has no token.
 */
function process(req, res) {
    // Editors must never get a cookie banner inside Content Studio.
    if (!req || req.mode !== 'live') {
        return res;
    }

    var config = portal.getSiteConfig() || {};
    var token = typeof config.publicToken === 'string' ? config.publicToken.trim() : '';
    if (!token) {
        return res;
    }

    var tag = scriptTag(token);
    res.pageContributions = res.pageContributions || {};
    var headBegin = toArray(res.pageContributions.headBegin);

    // First matters. The banner script has to set its consent defaults before
    // analytics, tag manager and pixel tags run, so it goes ahead of whatever
    // the page and other apps have already contributed.
    if (headBegin.indexOf(tag) === -1) {
        headBegin.unshift(tag);
    }
    res.pageContributions.headBegin = headBegin;

    return res;
}

exports.scriptTag = scriptTag;
exports.process = process;
