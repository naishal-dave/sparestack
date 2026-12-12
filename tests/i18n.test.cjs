const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(file, "utf8");

test("navigation uses the target activity as the selected tab identity", () => {
  const sourceDir = path.join(root, "app/src/main/java/dev/sparestack");
  assert.match(read(path.join(sourceDir, "MobileUi.kt")), /val on = target == selected/);
  for (const activity of ["MainActivity", "AppsActivity", "SettingsActivity"]) {
    assert.ok(read(path.join(sourceDir, `${activity}.kt`)).includes(`design.page(${activity}::class.java,`));
  }
});

test("the Android app ships English resources and ignores a previous language selection", () => {
  const resources = path.join(root, "app/src/main/res");
  assert.deepEqual(fs.readdirSync(resources).filter(name => /^values-(?!v\d|night(?:-|$))(?:[a-z]{2}(?:-|$)|b\+)/.test(name)), []);
  const sourceDir = path.join(root, "app/src/main/java/dev/sparestack");
  assert.match(read(path.join(sourceDir, "MobileUi.kt")), /val locale = Locale\.ENGLISH/);
  assert.doesNotMatch(read(path.join(sourceDir, "Config.kt")), /var language/);
  assert.doesNotMatch(read(path.join(sourceDir, "SettingsActivity.kt")), /settings_language/);
});

test("migrated screens carry no hardcoded UI text", () => {
  const migrated = fs.readFileSync(path.join(root, "tests/i18n-migrated.txt"), "utf8")
    .split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
  const hardcoded = [
    /\bdesign\.text\(\s*"[^"]/,
    /\bdesign\.button\(\s*"[^"]/,
    /\bdesign\.banner\([^,]+,[^,]+,\s*"[^"]/,
    /\bdesign\.listRow\([^,]+,\s*"[^"]/,
    /\bdesign\.switchRow\([^,]+,\s*"[^"]/,
    /\bdesign\.group\([^,]+,\s*"[^"]/,
    /\bdesign\.header\(\s*"[^"]/,
    /\bdesign\.state\([^,]+,\s*"[^"]/,
    /\bdesign\.actionTile\([^,]+,\s*"[^"]/,
    /\bdesign\.gaugeTile\([^,]+,\s*"[^"]/,
    /\bdesign\.snackbar\(\s*"[^"]/,
    /\bdesign\.sheet\(\s*"[^"]/,
    /\bdesign\.confirm\(\s*"[^"]/,
    /\bdesign\.choose\(\s*"[A-Za-z]/,
    /\bdesign\.page\(\s*"[A-Za-z]/,
    /\bdesign\.pill\(\s*"[A-Za-z]/,
    /\bdesign\.segmented\(\s*listOf\(\s*"[A-Za-z]/,
    /\bdesign\.field\([^,]+,\s*"[A-Za-z]/,
    /\bsetText\(\s*"[A-Za-z]/,
    /\bsetTitle\(\s*"[A-Za-z]/,
    /\bcontentDescription\s*=\s*"[A-Za-z]/,
  ];
  for (const file of migrated) {
    const source = read(path.join(root, file));
    for (const pattern of hardcoded) {
      const hit = source.match(pattern);
      assert.equal(hit, null, `${file} still has hardcoded UI text: ${hit && hit[0]}`);
    }
  }
});

test("the website has only English pages and no language picker", () => {
  for (const file of ["site/index.html", "site/faq/index.html", "site/community/index.html"]) {
    const html = read(path.join(root, file));
    assert.match(html, /<html lang="en">/);
    assert.doesNotMatch(html, /nav-language|\/pt-br\//);
  }
  assert.equal(fs.existsSync(path.join(root, "site/pt-br/index.html")), false);
});
