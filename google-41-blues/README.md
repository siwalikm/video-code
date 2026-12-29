# A/B test a website in 15 lines

The code from my video ["Google Tested 41 Blues. One Made Them a Fortune."](https://youtu.be/cS4z950EvQI)

[`ab.ts`](netlify/edge-functions/ab.ts) is a Netlify edge function (15 lines without the imports and comments).
It picks version A or B on the server, before the page is sent, so there's no flicker and no blank page.

1. Every visitor gets a random ID in a cookie.
2. The ID is hashed, and the hash decides the version. Same visitor, same hash, same version, every time.
3. It logs two things, once per visitor: who saw which version, and who clicked the button.

## Try the demo

Fork this repo and import it in Netlify, with `google-41-blues` as the base directory. That's the only setting you need.
Version A is `public/index.html`, version B is `public/b/index.html`.
To see the other version, delete the `vid` cookie and reload (it's a coin flip, so this can take a few tries).

## Use it on your own site

1. Install the storage client: `npm install @netlify/blobs`
2. Copy `ab.ts` into `netlify/edge-functions/`.
3. Put a full copy of your page, with your change in it, in a folder called `b`.
4. Add this to the button you want to measure, in both versions:

   ```html
   <a href="/contact" onclick="navigator.sendBeacon('/click')">Get in touch</a>
   ```

5. For your next test, change the `TEST` name in `ab.ts`. Everyone gets a new coin flip and the old results stay where they are.

## Read the results

Each visitor is one entry in [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/). With the Netlify CLI:

```sh
netlify blobs:list hero-headline --prefix saw/A
netlify blobs:list hero-headline --prefix clicked/A
netlify blobs:list hero-headline --prefix saw/B
netlify blobs:list hero-headline --prefix clicked/B
```

Work out how many visitors you need *before* you start, with a [sample size calculator](https://www.evanmiller.org/ab-testing/sample-size.html).
It shows visitors per version, so double it. Then wait until you have them, and only then look (yes, this is the hard part).

## Good to know

- **Vercel and Cloudflare:** the idea is the same, but this code won't run there. The cookies, the storage and the rewrite are written for Netlify.
- **Caching:** the function runs before Netlify's own cache. If you have another CDN in front of Netlify, make sure it doesn't cache `/`, or everyone gets the same version.
- **Bots count too.** Nothing here filters them out.
- **Cookie law:** the cookie lasts 400 days and is used for measuring. Depending on where your visitors are, you may need consent for it.
- **Want more than this?** [GrowthBook](https://github.com/growthbook/growthbook) is open source and does it properly.
