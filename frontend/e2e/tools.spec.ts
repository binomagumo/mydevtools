import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("developer tools", () => {
  test("compares JSON values and reports invalid input", async ({ page }) => {
    await page.goto("/tools/json/compare");
    await page.getByLabel("Original JSON").fill('{"name":"old","list":[1]}');
    await page.getByLabel("Updated JSON").fill('{"list":[1,2],"name":"new"}');
    await page.getByRole("button", { name: "Compare" }).click();
    await expect(page.getByText("2 differences")).toBeVisible();
    await expect(page.getByText("$.name")).toBeVisible();
    await expect(page.getByText("$.list[1]")).toBeVisible();
    await page.getByLabel("Updated JSON").fill("{");
    await page.getByRole("button", { name: "Compare" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Comparison failed" })).toContainText("not valid JSON");
  });

  test("shows added and removed code lines", async ({ page }) => {
    await page.goto("/tools/text/diff");
    await page.getByLabel("Original code").fill("keep\nold");
    await page.getByLabel("Updated code").fill("keep\nnew");
    await page.getByRole("button", { name: "Compare" }).click();
    await expect(page.getByText("2 changed lines")).toBeVisible();
    await expect(page.getByText("old", { exact: true })).toBeVisible();
    await expect(page.getByText("new", { exact: true })).toBeVisible();
  });

  test("previews Markdown without rendering raw HTML", async ({ page }) => {
    await page.goto("/tools/text/markdown");
    await page.getByLabel("Markdown input").fill("# Title\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n<script>alert(1)</script>");
    await expect(page.getByRole("heading", { name: "Title" })).toBeVisible();
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.locator("script").filter({ hasText: "alert(1)" })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  });

  test("converts quoted CSV and JSON in both directions", async ({ page }) => {
    await page.goto("/tools/data/csv-json");
    await page.getByLabel("CSV input").fill('name,quote\nAda,"hello, world"');
    await page.getByRole("button", { name: "Convert" }).click();
    await expect(page.locator("pre")).toContainText('"quote": "hello, world"');
    await page.getByRole("button", { name: "Use output as input" }).click();
    await page.getByRole("button", { name: "Convert" }).click();
    await expect(page.locator("pre")).toContainText('Ada,"hello, world"');
    await page.getByRole("button", { name: "CSV to JSON" }).click();
    await page.getByLabel("CSV input").fill("name,name\nAda,Bob");
    await page.getByRole("button", { name: "Convert" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Conversion failed" })).toContainText("unique");
  });

  test("formats JSON and supports the keyboard shortcut", async ({ page }) => {
    await page.goto("/tools/json/formatter");
    await page.getByLabel("JSON input").fill('{"hello":"world"}');
    await page.getByRole("button", { name: "Format" }).click();

    await expect(page.locator("pre")).toContainText('"hello": "world"');

    await page.getByLabel("JSON input").fill('{"shortcut":true}');
    await page.getByLabel("JSON input").press("Control+Enter");
    await expect(page.locator("pre")).toContainText('"shortcut": true');
  });

  test("validates invalid JSON with an announced error", async ({ page }) => {
    await page.goto("/tools/json/validator");
    await page.getByLabel("JSON input").fill('{"broken":');
    await page.getByRole("button", { name: "Validate" }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: "Invalid JSON" }),
    ).toBeVisible();
  });

  test("minifies JSON and validates empty input", async ({ page }) => {
    await page.goto("/tools/json/minifier");
    await page.getByRole("button", { name: "Minify" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Enter JSON to minify" }),
    ).toBeVisible();

    await page.getByLabel("JSON input").fill('{ "hello": "world" }');
    await page.getByRole("button", { name: "Minify" }).click();
    await expect(page.locator("pre")).toHaveText('{"hello":"world"}');
  });

  test("runs the encoding tools and copies output", async ({ page }) => {
    await page.goto("/tools/encoding/base64");
    await page.getByLabel("Base64 input").fill("hello");
    await page.getByRole("button", { name: "Encode", exact: true }).last().click();
    await expect(page.locator("pre")).toHaveText("aGVsbG8=");

    await page.getByRole("button", { name: "Copy" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();

    await page.goto("/tools/encoding/url");
    await page.getByLabel("URL input").fill("hello world");
    await page.getByRole("button", { name: "Encode", exact: true }).last().click();
    await expect(page.locator("pre")).toHaveText("hello%20world");
  });

  test("runs security and generator tools", async ({ page }) => {
    await page.goto("/tools/security/hash");
    await page.getByLabel("Hash input").fill("hello");
    await page.getByRole("button", { name: "Generate Hash" }).click();
    await expect(page.locator("pre")).toHaveText(
      "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
    );

    await page.goto("/tools/security/jwt");
    await page.getByLabel("JWT input").fill("eyJhbGciOiJub25lIn0.eyJzdWIiOiJkZW1vIn0.");
    await page.getByRole("button", { name: "Decode" }).click();
    await expect(page.getByText("Header", { exact: true })).toBeVisible();
    await expect(page.getByText("Payload", { exact: true })).toBeVisible();

    await page.goto("/tools/generators/uuid");
    await page.getByRole("button", { name: "Generate" }).click();
    await expect(page.getByText(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    )).toBeVisible();
  });

  test("searches tools and supports the mobile menu", async ({ page }) => {
    await page.goto("/tools/json/formatter");
    await page.getByRole("button", { name: /Search tools/ }).click();
    await page.getByRole("textbox", { name: "Search tools" }).fill("JWT");
    await expect(page.getByRole("button", { name: "JWT" })).toBeVisible();
    await page.getByRole("button", { name: "JWT" }).click();
    await expect(page).toHaveURL(/\/tools\/security\/jwt$/);

    if (test.info().project.name === "mobile-chromium") {
      await page.getByRole("button", { name: "Open tool menu" }).click();
      await expect(page.getByRole("dialog", { name: "Tool navigation" })).toBeVisible();
      await page.getByRole("link", { name: "Base64" }).click();
      await expect(page).toHaveURL(/\/tools\/encoding\/base64$/);
    }
  });

  test("restores focus when the search dialog closes", async ({ page }) => {
    await page.goto("/tools/json/formatter");
    const trigger = page.getByRole("button", { name: /Search tools/ }).first();
    await trigger.focus();
    await page.keyboard.press("Control+k");

    const dialog = page.getByRole("dialog", { name: "Search tools" });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Search tools" })).toBeFocused();
    await page.keyboard.press("Escape");

    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("reflows without horizontal page scrolling at narrow width", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/tools/json/formatter");

    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflows).toBe(false);
  });

  test("shows a recoverable API failure", async ({ page }) => {
    await page.route("**/api-proxy/api/json/format", (route) => route.abort());
    await page.goto("/tools/json/formatter");
    await page.getByLabel("JSON input").fill('{"hello":"world"}');
    await page.getByRole("button", { name: "Format" }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: /API is unavailable/ }),
    ).toBeVisible();
  });

  test("has no automated accessibility violations on the formatter", async ({ page }) => {
    await page.goto("/tools/json/formatter");
    const results = await new AxeBuilder({ page }).analyze();

    expect(results.violations).toEqual([]);
  });

  test("new tools convert timestamps and show JSON as a tree", async ({ page }) => {
    await page.goto("/tools/data/timestamp");
    await page.getByLabel("Timestamp or ISO date").fill("1700000000");
    await page.getByRole("button", { name: "Convert" }).click();
    await expect(page.getByText("2023-11-14T22:13:20.000Z")).toBeVisible();
    await page.getByLabel("Timestamp or ISO date").fill("not a date");
    await page.getByRole("button", { name: "Convert" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Conversion failed" })).toContainText("valid timestamp");

    await page.goto("/tools/json/formatter");
    await page.getByLabel("JSON input").fill('{"user":{"name":"Ada"}}');
    await page.getByRole("button", { name: "Format" }).click();
    await page.getByRole("button", { name: "Tree" }).click();
    await page.locator("summary", { hasText: "user" }).click();
    await expect(page.locator("span", { hasText: '"Ada"' })).toBeVisible();
  });

  test("new tools format XML and SQL and report invalid input", async ({ page }) => {
    await page.goto("/tools/data/xml");
    await page.getByLabel("XML input").fill("<root><item>value</item></root>");
    await page.getByRole("button", { name: "Format XML" }).click();
    await expect(page.locator("pre")).toContainText("<item>value</item>");
    await page.getByLabel("XML input").fill("<root>");
    await page.getByRole("button", { name: "Format XML" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "XML validation failed" })).toBeVisible();

    await page.goto("/tools/data/sql");
    await page.getByLabel("SQL input").fill("select id,name from users where active=true");
    await page.getByRole("button", { name: "Format SQL" }).click();
    await expect(page.locator("pre")).toContainText("SELECT");
    await expect(page.locator("pre")).toContainText("FROM");
  });

  test("new tools validate schemas and test regex replacements", async ({ page }) => {
    await page.goto("/tools/json/schema");
    await page.getByLabel("JSON Schema").fill('{"type":"object","required":["name"]}');
    await page.getByLabel("JSON data").fill("{}");
    await page.getByRole("button", { name: "Validate schema" }).click();
    await expect(page.getByText("Schema validation errors")).toBeVisible();
    await expect(page.getByText(/required property/)).toBeVisible();
    await page.getByLabel("JSON data").fill('{"name":"Ada"}');
    await page.getByRole("button", { name: "Validate schema" }).click();
    await expect(page.getByText("Valid against schema")).toBeVisible();
    await page.getByLabel("JSON Schema").fill('{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"array","prefixItems":[{"type":"string"}]}');
    await page.getByLabel("JSON data").fill("[42]");
    await page.getByRole("button", { name: "Validate schema" }).click();
    await expect(page.getByText("Schema validation errors")).toBeVisible();

    await page.goto("/tools/text/regex");
    await page.getByLabel("Regex pattern").fill("(\\w+)@(\\w+)");
    await page.getByLabel("Regex test text").fill("ada@example");
    await page.getByLabel("Preview replacement").check();
    await page.getByLabel("Replacement text").fill("redacted");
    await page.getByRole("button", { name: "Test regex" }).click();
    await expect(page.getByText("1 match")).toBeVisible();
    await expect(page.getByText("Groups:", { exact: false })).toBeVisible();
    await expect(page.locator("pre")).toHaveText("redacted");
  });

  test("requested tools convert YAML, XML, and HTML entities", async ({ page }) => {
    await page.goto("/tools/data/json-yaml");
    await page.getByLabel("JSON input").fill('{"name":"Ada"}');
    await page.getByRole("button", { name: "Convert", exact: true }).click();
    await expect(page.locator("pre")).toContainText("name: Ada");
    await page.getByRole("button", { name: "Use output as input" }).click();
    await page.getByRole("button", { name: "Convert", exact: true }).click();
    await expect(page.locator("pre")).toContainText('"name": "Ada"');

    await page.goto("/tools/data/xml-json");
    await page.getByLabel("XML input").fill('<person id="1"><name>Ada</name></person>');
    await page.getByRole("button", { name: "Convert", exact: true }).click();
    await expect(page.locator("pre")).toContainText('"@_id": "1"');
    await page.getByRole("button", { name: "Use output as input" }).click();
    await page.getByRole("button", { name: "Convert", exact: true }).click();
    await expect(page.locator("pre")).toContainText('<person id="1">');

    await page.goto("/tools/encoding/html");
    await page.getByLabel("Text input").fill("<b>Ada & Bob</b>");
    await page.getByRole("button", { name: "Convert", exact: true }).click();
    await expect(page.locator("pre")).toContainText("&lt;b&gt;Ada &amp; Bob&lt;/b&gt;");
    await page.getByRole("button", { name: "Use output as input" }).click();
    await page.getByRole("button", { name: "Convert", exact: true }).click();
    await expect(page.locator("pre")).toHaveText("<b>Ada & Bob</b>");
  });

  test("requested tools build cron schedules and query JSONPath", async ({ page }) => {
    await page.goto("/tools/generators/cron");
    await page.getByLabel("Minute", { exact: true }).fill("0");
    await page.getByLabel("Hour", { exact: true }).fill("9");
    await page.getByRole("button", { name: "Build expression" }).click();
    await expect(page.getByLabel("Cron expression")).toHaveValue("0 9 * * *");
    await expect(page.getByText("Next runs in", { exact: false })).toBeVisible();
    await page.getByLabel("Cron expression").fill("invalid");
    await page.getByRole("button", { name: "Explain & preview" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Invalid cron expression" })).toBeVisible();

    await page.goto("/tools/json/path");
    await page.getByLabel("JSON input").fill('{"items":[{"price":5},{"price":20}]}');
    await page.getByLabel("JSONPath expression").fill("$.items[?(@.price > 10)].price");
    await page.getByRole("button", { name: "Run JSONPath" }).click();
    await expect(page.locator("pre")).toContainText('"value": 20');
    await expect(page.getByRole("status").filter({ hasText: "1 match" })).toBeVisible();
  });

  test("requested tools convert cURL and generate types", async ({ page }) => {
    await page.goto("/tools/data/curl-code");
    await page.getByLabel("cURL command").fill("curl -X POST https://example.com/api -d 'name=Ada'");
    await page.getByRole("button", { name: "Convert cURL" }).click();
    await expect(page.locator("pre")).toContainText("fetch(");
    await page.getByLabel("Output language").selectOption("python");
    await page.getByRole("button", { name: "Convert cURL" }).click();
    await expect(page.locator("pre")).toContainText("requests.post");

    await page.goto("/tools/json/types");
    await page.getByLabel("JSON sample").fill('{"name":"Ada","age":37}');
    await page.getByRole("button", { name: "Generate types" }).click();
    await expect(page.locator("pre")).toContainText("interface Root");
    await page.getByLabel("Output language").selectOption("csharp");
    await page.getByRole("button", { name: "Generate types" }).click();
    await expect(page.locator("pre")).toContainText("class Root");
  });
});
