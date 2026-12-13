
const cfg = window.PORTFOLIO_CONFIG, api = cfg.oauthWorkerUrl;
const $ = id => document.getElementById(id);

let session = sessionStorage.getItem("writing_session");
let writings = [];
let currentCoverImage = "";

function status(s) {
  $("status").textContent = s;
}

async function call(path, opts = {}) {
  const r = await fetch(api + path, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(session ? { Authorization: "Bearer " + session } : {}),
      ...(opts.headers || {})
    }
  });

  const d = await r.json().catch(() => ({}));

  if (!r.ok) throw new Error(d.error || "Request failed");

  return d;
}

async function uploadCoverImage(file) {
  if (!file) return null;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Please select a JPG, PNG or WEBP image.");
  }

  if (file.size > 4 * 1024 * 1024) {
    throw new Error("Please choose an image smaller than 4 MB.");
  }

  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.readAsDataURL(file);
  });

  const result = await call("/api/upload-image", {
    method: "POST",
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
      content: base64
    })
  });

  return result.imageUrl;
}

$("coverImage").addEventListener("change", () => {
  const file = $("coverImage").files[0];

  if (!file) return;

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    status("Please select a JPG, PNG or WEBP image.");
    $("coverImage").value = "";
    return;
  }

  const preview = $("coverPreview");
  const wrap = $("coverPreviewWrap");

  preview.src = URL.createObjectURL(file);
  wrap.hidden = false;
});

async function load() {
  const me = await call("/api/me");
  $("account").textContent = "Signed in as " + me.login;

  const d = await call("/api/writings");
  writings = d.data.writings || [];

  render();

  $("login").hidden = true;
  $("editor").hidden = false;

  status("You are signed in. Add a new piece below.");
}

function render() {
  $("items").innerHTML = "";

  writings.forEach((w, i) => {
    const el = document.createElement("div");
    el.className = "item";

    const t = document.createElement("strong");
    t.textContent = w.title;

    const s = document.createElement("small");
    s.textContent =
      " · " + w.category +
      " · " + w.status +
      (w.featured === true ? " · Featured" : "");

    const b = document.createElement("button");
    b.className = "secondary";
    b.textContent = "Edit";

    b.onclick = () => {
      $("title").value = w.title;
      $("category").value = w.category;
      $("excerpt").value = w.excerpt;
      $("body").innerHTML = w.body;

      currentCoverImage = w.coverImage || "";
      $("coverImage").value = "";

      if (currentCoverImage) {
        $("coverPreview").src = currentCoverImage;
        $("coverPreviewWrap").hidden = false;
      } else {
        $("coverPreviewWrap").hidden = true;
      }

      $("published").checked = w.status === "published";
      $("featured").checked = w.featured === true;

      $("save").dataset.edit = String(i);

      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const del = document.createElement("button");
    del.className = "secondary";
    del.textContent = "Delete";

    del.onclick = async () => {
      if (!confirm("Are you sure you want to delete this writing?")) return;

      const previous = [...writings];
      writings = writings.filter((item, index) => index !== i);
      render();

      try {
        await call("/api/writings", {
          method: "POST",
          body: JSON.stringify({ writings })
        });

        status("Writing deleted successfully.");
      } catch (e) {
        writings = previous;
        render();
        status("Delete failed: " + e.message);
      }
    };

    el.append(t, s, b, del);
    $("items").append(el);
  });
}

$("login").onclick = () => location.href = api + "/auth/login";

$("save").onclick = async () => {
  const title = $("title").value.trim();
  const body = $("body").innerHTML.trim();

  if (!title || !body) {
    status("Please enter a title and the full writing.");
    return;
  }

  const i = $("save").dataset.edit;

  try {
    const selectedFile = $("coverImage").files[0];

    if (selectedFile) {
      status("Uploading cover image...");
      currentCoverImage = await uploadCoverImage(selectedFile);
    }

    const item = {
      id: i !== undefined
        ? writings[Number(i)].id
        : crypto.randomUUID(),

      title,
      category: $("category").value,
      excerpt: $("excerpt").value.trim(),
      body,
      coverImage: currentCoverImage,

      featured: $("featured").checked,

      status: $("published").checked ? "published" : "draft",
      updatedAt: new Date().toISOString()
    };

    if (i !== undefined) {
      writings[Number(i)] = item;
      delete $("save").dataset.edit;
    } else {
      writings.unshift(item);
    }

    await call("/api/writings", {
      method: "POST",
      body: JSON.stringify({ writings })
    });

    status("Saved successfully to GitHub.");

    render();

    $("title").value = "";
    $("excerpt").value = "";
    $("body").innerHTML = "";
    $("coverImage").value = "";
    $("coverPreview").src = "";
    $("coverPreviewWrap").hidden = true;

    $("featured").checked = false;
    $("published").checked = true;

    currentCoverImage = "";

  } catch (e) {
    status("Save failed: " + e.message);
  }
};

$("logout").onclick = async () => {
  try {
    await call("/api/logout", { method: "POST" });
  } catch {}

  sessionStorage.removeItem("writing_session");
  session = null;
  location.reload();
};

(async () => {
  const hash = new URLSearchParams(location.hash.slice(1));
  const ticket = hash.get("ticket");

  if (ticket) {
    history.replaceState(null, "", location.pathname);

    try {
      const d = await call("/api/exchange", {
        method: "POST",
        body: JSON.stringify({ ticket })
      });

      session = d.session;
      sessionStorage.setItem("writing_session", session);

    } catch (e) {
      status(e.message);
    }
  }

  if (session) {
    try {
      await load();
    } catch (e) {
      sessionStorage.removeItem("writing_session");
      session = null;
      status("Please sign in with GitHub.");
    }
  }
})();

document.querySelectorAll(".editor-toolbar [data-command]").forEach(button => {
  button.addEventListener("click", () => {
    const editor = $("body");
    editor.focus();

    const command = button.dataset.command;
    const value = button.dataset.value || null;

    document.execCommand(command, false, value);
  });
});
