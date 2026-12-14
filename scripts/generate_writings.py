
import json
import re
import html
from pathlib import Path
from html.parser import HTMLParser
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "content" / "writings.json"
OUTPUT_DIR = ROOT / "writings"
SITEMAP_FILE = ROOT / "sitemap.xml"

BASE_URL = "https://avwrites.github.io"
AUTHOR = "Abhishek Verma"

ALLOWED_TAGS = {
    "p", "br", "h2", "blockquote",
    "ul", "ol", "li", "strong", "b", "em", "i"
}

VOID_TAGS = {"br"}


class SafeHTMLParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.output = []

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        if tag in ALLOWED_TAGS:
            self.output.append(f"<{tag}>")

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag in ALLOWED_TAGS and tag not in VOID_TAGS:
            self.output.append(f"</{tag}>")

    def handle_data(self, data):
        self.output.append(html.escape(data))

    def get_html(self):
        return "".join(self.output)


def safe_content(value):
    parser = SafeHTMLParser()
    parser.feed(str(value or ""))
    parser.close()
    return parser.get_html()


def clean_text(value):
    return re.sub(r"\s+", " ", str(value or "")).strip()


def make_page(item):
    writing_id = str(item["id"])
    title = clean_text(item.get("title")) or "Untitled"
    excerpt = clean_text(item.get("excerpt"))
    category = clean_text(item.get("label") or item.get("category"))
    body = safe_content(item.get("body"))

    page_url = f"{BASE_URL}/writings/{writing_id}.html"

    description = excerpt or f"Read {title} by {AUTHOR}."

    description = description[:300]

    cover = ""
    if item.get("coverImage"):
        image_url = html.escape(str(item["coverImage"]), quote=True)
        cover = f"""
        <img class="reading-cover"
             src="{image_url}"
             alt="{html.escape(title, quote=True)}">
        """

    published_date = item.get("updatedAt", "")
    date_html = ""

    if published_date:
        date_html = f"""
        <p class="reading-date">
          Last updated: {html.escape(published_date[:10])}
        </p>
        """

    structured_data = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": title,
        "description": description,
       "author": {
    "@type": "Person",
    "@id": f"{BASE_URL}/about.html#author",
    "name": AUTHOR,
    "url": f"{BASE_URL}/about.html"
},
        "mainEntityOfPage": page_url,
        "dateModified": published_date or None,
        "image": item.get("coverImage") or None,
        "inLanguage": "hi"
    }

    structured_data = {
        key: value
        for key, value in structured_data.items()
        if value is not None
    }

    return f"""<!DOCTYPE html>
<html lang="hi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <title>{html.escape(title)} | {AUTHOR}</title>

  <meta name="description"
        content="{html.escape(description, quote=True)}">
  <meta name="author" content="{AUTHOR}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="{page_url}">

 
<meta property="og:type" content="article">
<meta property="og:title" content="{html.escape(title, quote=True)}">
<meta property="og:description"
      content="{html.escape(description, quote=True)}">
<meta property="og:url" content="{page_url}">
<meta property="og:site_name" content="{AUTHOR}">
<meta property="og:locale" content="hi_IN">

{f'<meta property="og:image" content="{html.escape(str(item["coverImage"]), quote=True)}">' if item.get("coverImage") else ''}

<meta name="twitter:card"
      content="{'summary_large_image' if item.get('coverImage') else 'summary'}">
<meta name="twitter:title" content="{html.escape(title, quote=True)}">
<meta name="twitter:description"
      content="{html.escape(description, quote=True)}">
{f'<meta name="twitter:image" content="{html.escape(str(item["coverImage"]), quote=True)}">' if item.get("coverImage") else ''}


  <script type="application/ld+json">
  {json.dumps(structured_data, ensure_ascii=False, indent=2)}
  </script>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;500;600;700&display=swap" rel="stylesheet">

  <style>
    * {{ box-sizing: border-box; }}

    body {{
      margin: 0;
      background: #f4f0e8;
      color: #302820;
    }}

    .site-header {{
      padding: 22px 5%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #d7cfc2;
      font-family: "DM Sans", sans-serif;
    }}

    .logo {{
      font-size: 24px;
      font-weight: 700;
      color: #25221f;
      text-decoration: none;
    }}

    .logo span {{ color: #8c4b3d; }}

    .text-link, .back-link {{
      color: #8c4b3d;
      text-decoration: none;
      font-family: "DM Sans", sans-serif;
      font-size: 14px;
    }}

    .reading-page {{
      max-width: 850px;
      margin: 0 auto;
      padding: 65px 24px 90px;
    }}

    .back-link {{
      display: inline-block;
      margin-bottom: 45px;
    }}

    .reading-category {{
      color: #8c4b3d;
      letter-spacing: 2px;
      font: 600 12px "DM Sans", sans-serif;
      text-transform: uppercase;
    }}

    h1 {{
      font: 500 clamp(34px, 6vw, 58px)/1.55
        "Noto Serif Devanagari", serif;
      margin: 18px 0;
    }}

    .reading-excerpt {{
      color: #716b63;
      font: 19px/2 "Noto Serif Devanagari", serif;
      margin-bottom: 30px;
    }}

    .reading-date {{
      color: #716b63;
      font: 12px "DM Sans", sans-serif;
    }}

    

    .reading-cover {{
      display: block;
      width: 100%;
      height: auto;
      max-height: none;
      object-fit: contain;
      object-position: center center;
      margin: 35px auto;
      border-radius: 4px;
    }}


    .reading-body {{
      max-width: 720px;
      margin: 50px auto 0;
      font: 20px/2.2 "Noto Serif Devanagari", serif;
      overflow-wrap: anywhere;
    }}

    .reading-body p {{ margin: 0 0 30px; }}

    .reading-body h2 {{
      font-size: 28px;
      line-height: 1.7;
      margin: 45px 0 20px;
    }}

    .reading-body blockquote {{
      border-left: 3px solid #b49a78;
      padding: 8px 0 8px 22px;
      margin: 38px 0;
      color: #75624e;
      font-style: italic;
    }}

    .reading-body ul, .reading-body ol {{
      padding-left: 30px;
      margin: 25px 0;
    }}

    footer {{
      text-align: center;
      border-top: 1px solid #d7cfc2;
      padding: 25px;
      color: #716b63;
      font: 12px "DM Sans", sans-serif;
    }}

    @media(max-width: 600px) {{
      .reading-page {{ padding: 35px 20px 65px; }}
      h1 {{ font-size: 34px; line-height: 1.6; }}
      .reading-body {{ font-size: 18px; line-height: 2.15; }}
      .reading-excerpt {{ font-size: 17px; }}
      .reading-body h2 {{ font-size: 24px; }}
    }}
  </style>
</head>

<body>
  <header class="site-header">
    <a class="logo" href="{BASE_URL}/">AV<span>.</span></a>
    <a href="{BASE_URL}/" class="text-link">Back to portfolio</a>
  </header>

  <main class="reading-page">
    <a href="{BASE_URL}/" class="back-link">← Back to all writings</a>

    <p class="reading-category">{html.escape(category)}</p>

    <h1>{html.escape(title)}</h1>

    {f'<p class="reading-excerpt">{html.escape(excerpt)}</p>' if excerpt else ''}

    {date_html}

    {cover}

    <article class="reading-body">
      {body}
    </article>
  </main>

  <footer>
    © {AUTHOR} · Written with feeling.
  </footer>
</body>
</html>
"""


def main():
    if not DATA_FILE.exists():
        raise FileNotFoundError(f"Missing file: {DATA_FILE}")

    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    writings = data.get("writings", [])

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    published = [
        item for item in writings
        if isinstance(item, dict)
        and item.get("id")
        and item.get("title")
        and item.get("status") == "published"
    ]

    active_files = set()

    for item in published:
        writing_id = str(item["id"])

        if not re.fullmatch(r"[a-zA-Z0-9_-]+", writing_id):
            print(f"Skipping invalid writing ID: {writing_id}")
            continue

        filename = f"{writing_id}.html"
        active_files.add(filename)

        output_file = OUTPUT_DIR / filename
        output_file.write_text(make_page(item), encoding="utf-8")

        print(f"Generated: writings/{filename}")

    # Remove only obsolete UUID-style generated pages.
    for old_file in OUTPUT_DIR.glob("*.html"):
        if (
            re.fullmatch(
                r"[0-9a-fA-F-]{36}\.html",
                old_file.name
            )
            and old_file.name not in active_files
        ):
            old_file.unlink()
            print(f"Removed obsolete page: {old_file.name}")

    # Generate sitemap.
    namespace = "http://www.sitemaps.org/schemas/sitemap/0.9"
    ET.register_namespace("", namespace)

    urlset = ET.Element(f"{{{namespace}}}urlset")

    homepage = ET.SubElement(urlset, f"{{{namespace}}}url")
    ET.SubElement(homepage, f"{{{namespace}}}loc").text = BASE_URL + "/"

    for item in published:
        writing_id = str(item["id"])

        if not re.fullmatch(r"[a-zA-Z0-9_-]+", writing_id):
            continue

        url = ET.SubElement(urlset, f"{{{namespace}}}url")
        ET.SubElement(url, f"{{{namespace}}}loc").text = (
            f"{BASE_URL}/writings/{writing_id}.html"
        )

    tree = ET.ElementTree(urlset)
    tree.write(
        SITEMAP_FILE,
        encoding="UTF-8",
        xml_declaration=True
    )

    print(f"Generated sitemap with {len(published) + 1} URLs.")


if __name__ == "__main__":
    main()
