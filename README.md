# Consentify for Enonic XP

Adds the [Consentify](https://www.consentify.app) cookie consent banner to a site built on Enonic XP.

Install the app, add it to your site and paste your public token. The Consentify script is then printed as the first thing in the `<head>` of every page. No template has to be edited.

## What Consentify does

- Shows a cookie banner you design in the Consentify dashboard, in the visitor's language.
- Holds analytics and marketing tags (Google Analytics, Google Tag Manager, Meta Pixel and others) back until the visitor has consented.
- Keeps a consent log with timestamp and policy version.
- Lets an agency manage every client site from one dashboard.

Consentify has a free plan. See [consentify.app](https://www.consentify.app) for plans and prices.

## Requirements

| App version | Enonic XP |
| --- | --- |
| 2.x | 8.0 or newer |
| 1.x | 7.11 or newer |

## Setup

1. Create an account at [consentify.app](https://www.consentify.app) and add your domain.
2. Copy the domain's public token from the [Consentify dashboard](https://www.consentify.app/dashboard?platform=enonic).
3. Install **Consentify** from Enonic Market, in the Applications admin tool.
4. In Content Studio, edit your site, add **Consentify** under Applications, open its configuration and paste the token into **Public token**.
5. Publish the site. Open a page and check that the banner shows.

### Remove the tags Consentify now loads

Every analytics or marketing tool you switch on in Consentify has to be removed from your own templates and from other apps on the site. Otherwise it loads twice, and the copy in your template loads before consent.

### Several sites in one installation

A token in Consentify belongs to one domain. The token is part of each site's own configuration, so give every site the token of its domain. A site with no token gets no script.

## How the script is added

The app registers a response processor that adds this tag to the page as a page contribution, first inside `<head>`:

```html
<script async src="https://www.consentify.app/api/gateway?token=your-public-token"></script>
```

It has to come first. The script must set its consent defaults before analytics and marketing tags run, or they have already set their cookies by the time the visitor sees the banner.

The script is only added to the live site. Editors do not get a banner in Content Studio's preview and edit modes.

### If the banner does not show

- Check that the site with the token is published, not only saved.
- Page contributions only work on HTML responses that have a `<head>` tag.
- Headless sites, where another application renders the pages (Next.js with Next.XP, for example), do not run response processors. Add the script tag from the Consentify dashboard to that application instead.

### Let visitors change their mind

Add a button or link with the id `revoke-consent-btn` anywhere in your templates, and Consentify opens the banner again when it is clicked.

## External service

The app makes the visitor's browser load a script from `https://www.consentify.app/api/gateway?token=YOUR_TOKEN`. The public token identifies your domain. The app itself sends nothing from your server. The Consentify script records consent decisions as described in the [privacy policy](https://www.consentify.app/privacy).

- [Terms of Service](https://www.consentify.app/tos)
- [Privacy Policy](https://www.consentify.app/privacy)
- [Data Processing Agreement](https://www.consentify.app/dpa)

## Development

The repository holds two small Gradle projects that share one script:

| Path | What it is |
| --- | --- |
| `shared/lib/consentify.js` | The response processor logic, used by both builds. |
| `xp8/` | The XP 8 app (YAML descriptors in `cms/`). Version 2.x. Needs Java 25 to build. |
| `xp7/` | The XP 7 app (XML descriptors in `site/`). Version 1.x. Builds with Java 11 to 21. |
| `maven/` | The public Maven repository Enonic Market downloads the JARs from. |
| `test/` | Unit tests for the shared script. |

```bash
node --test test/*.test.js      # unit tests
cd xp8 && ./gradlew build       # build/libs/consentify.jar
cd xp7 && ./gradlew build
```

### Releasing a new version

1. Raise `version` in `xp8/gradle.properties` and `xp7/gradle.properties`, and add the change to `CHANGELOG.md`.
2. In each of `xp8` and `xp7`, run `./gradlew clean publish -Pcom.enonic.xp.app.production=true`. This writes the JAR into `maven/`.
3. Commit, including the new files in `maven/`, and push.
4. Email the new version number, minimum XP version and changelog to market@enonic.com.

The Maven coordinates are group `app.consentify.enonic`, artifact `consentify`, in the repository `https://raw.githubusercontent.com/Victoraareskjold/consentify-enonic/main/maven`.

## License

MIT. See `LICENSE.txt` and `NOTICE.txt`.
