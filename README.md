# NOTT for Telegram Android

Nótt, Rökkr and Dagr, the dark, graphite and light variants of [NOTT theme](https://github.com/nott-theme/nott), for Telegram for Android.

<!-- screenshot -->

## Install

Send the `.attheme` file to **Saved Messages**, tap it, check the preview and tap **Apply**.

### Chat background

The theme sets colours only, not a picture. For the picture behind the chats, download **Shift** from [nott-theme/wallpapers](https://github.com/nott-theme/wallpapers) or [nottlab.org/theme](https://nottlab.org/theme#wallpapers): `nott/shift-phone.png` for Nótt, `rokkr/shift-phone.png` for Rökkr, `dagr/shift-phone.png` for Dagr. Then set it in **Settings → Chat Settings → Change Chat Wallpaper**.

## Manual install

1. Download [NOTT Nótt.attheme](./NOTT%20Nótt.attheme) for dark, [NOTT Rökkr.attheme](./NOTT%20Rökkr.attheme) for graphite or [NOTT Dagr.attheme](./NOTT%20Dagr.attheme) for light.
2. Open **Saved Messages** in Telegram and send the download as a file.
3. Tap the file in the chat to open the theme preview.
4. Check the preview and tap **Apply** to turn the theme on.

## Contributing

Issues and pull requests are welcome. The colours come from the palette in [nott-theme/nott](https://github.com/nott-theme/nott), so a colour change starts there.

With Node.js 18 or later, run `node scripts/build.mjs` to rebuild the three themes and the contrast table. Run `node scripts/build.mjs --check` to verify them without writing files. No packages are needed.

## License

[MIT](./LICENSE)
