(function () {
  const dropZone = document.getElementById("dropZone");
  const fileInput = document.getElementById("fileInput");
  const previewStage = document.getElementById("previewStage");
  const originalPreview = document.getElementById("originalPreview");
  const convertedPreview = document.getElementById("convertedPreview");
  const originalMeta = document.getElementById("originalMeta");
  const convertedMeta = document.getElementById("convertedMeta");

  const targetFormat = document.getElementById("targetFormat");
  const qualityGroup = document.getElementById("qualityGroup");
  const qualityRange = document.getElementById("qualityRange");
  const qualityValue = document.getElementById("qualityValue");
  const fillWhiteBg = document.getElementById("fillWhiteBg");
  const outputName = document.getElementById("outputName");
  const extBadge = document.getElementById("extBadge");

  const sizeSummary = document.getElementById("sizeSummary");
  const origSizeText = document.getElementById("origSizeText");
  const convSizeText = document.getElementById("convSizeText");
  const ratioText = document.getElementById("ratioText");

  const convertBtn = document.getElementById("convertBtn");
  const downloadBtn = document.getElementById("downloadBtn");
  const statusMessage = document.getElementById("statusMessage");

  let sourceFile = null;
  let sourceImage = null;
  let sourceObjectUrl = null;
  let convertedObjectUrl = null;

  const MIME_TO_EXT = {
    "image/webp": ".webp",
    "image/png": ".png",
    "image/jpeg": ".jpg",
  };

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    const units = ["B", "KB", "MB"];
    const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const val = bytes / Math.pow(1024, idx);
    return `${val >= 100 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
  }

  function stripExtension(filename) {
    return filename.replace(/\.[^/.]+$/, "");
  }

  function sanitizeBaseName(name) {
    const cleaned = (name || "converted-image").trim().replace(/[\\/:*?"<>|]/g, "_");
    return cleaned || "converted-image";
  }

  function syncFormatUi() {
    const mime = targetFormat.value;
    const ext = MIME_TO_EXT[mime] || ".png";
    extBadge.textContent = ext;

    const isLossy = mime === "image/jpeg" || mime === "image/webp";
    qualityGroup.classList.toggle("hidden", !isLossy);
    qualityValue.textContent = `${Math.round(parseFloat(qualityRange.value) * 100)}%`;

    if (mime === "image/jpeg" && !fillWhiteBg.checked) {
      fillWhiteBg.checked = true;
    }

    if (sourceFile) {
      const base = sanitizeBaseName(outputName.value || stripExtension(sourceFile.name));
      downloadBtn.download = `${base}${ext}`;
    }
  }

  function setStatus(msg) {
    statusMessage.textContent = msg;
  }

  function loadImageFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      setStatus("이미지 파일만 선택할 수 있습니다.");
      return;
    }

    if (sourceObjectUrl) {
      URL.revokeObjectURL(sourceObjectUrl);
    }

    sourceFile = file;
    sourceObjectUrl = URL.createObjectURL(file);

    const img = new Image();
    img.onload = () => {
      sourceImage = img;
      originalPreview.src = sourceObjectUrl;
      originalMeta.textContent = `${img.naturalWidth}×${img.naturalHeight} · ${formatBytes(file.size)}`;

      outputName.value = stripExtension(file.name);
      previewStage.classList.remove("hidden");
      convertBtn.disabled = false;

      syncFormatUi();
      convertCurrentImage();
    };
    img.onerror = () => {
      setStatus("이미지를 불러오지 못했습니다. 다른 파일을 시도해 주세요.");
    };
    img.src = sourceObjectUrl;
  }

  function convertCurrentImage() {
    if (!sourceImage || !sourceFile) return;

    const mime = targetFormat.value;
    const ext = MIME_TO_EXT[mime] || ".png";
    const quality = parseFloat(qualityRange.value);

    const canvas = document.createElement("canvas");
    canvas.width = sourceImage.naturalWidth;
    canvas.height = sourceImage.naturalHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setStatus("Canvas 컨텍스트를 초기화할 수 없습니다.");
      return;
    }

    if (fillWhiteBg.checked || mime === "image/jpeg") {
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    ctx.drawImage(sourceImage, 0, 0);

    const effectiveQuality = mime === "image/png" ? undefined : quality;

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setStatus("이미지 변환에 실패했습니다.");
          return;
        }

        if (convertedObjectUrl) {
          URL.revokeObjectURL(convertedObjectUrl);
        }
        convertedObjectUrl = URL.createObjectURL(blob);

        const baseName = sanitizeBaseName(outputName.value || stripExtension(sourceFile.name));
        const finalFileName = `${baseName}${ext}`;

        convertedPreview.src = convertedObjectUrl;
        convertedMeta.textContent = `${canvas.width}×${canvas.height} · ${formatBytes(blob.size)}`;

        origSizeText.textContent = formatBytes(sourceFile.size);
        convSizeText.textContent = formatBytes(blob.size);

        const diffPct = ((blob.size - sourceFile.size) / sourceFile.size) * 100;
        ratioText.classList.remove("ratio-down", "ratio-up");
        if (diffPct <= 0) {
          ratioText.textContent = `${diffPct.toFixed(1)}%`;
          ratioText.classList.add("ratio-down");
        } else {
          ratioText.textContent = `+${diffPct.toFixed(1)}%`;
          ratioText.classList.add("ratio-up");
        }
        sizeSummary.classList.remove("hidden");

        downloadBtn.href = convertedObjectUrl;
        downloadBtn.download = finalFileName;
        downloadBtn.classList.remove("disabled");
        downloadBtn.removeAttribute("aria-disabled");

        setStatus(`변환 완료: ${finalFileName}`);
      },
      mime,
      effectiveQuality
    );
  }

  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) loadImageFile(file);
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropZone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
    });
  });

  dropZone.addEventListener("drop", (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) loadImageFile(file);
  });

  targetFormat.addEventListener("change", () => {
    syncFormatUi();
    if (sourceImage) convertCurrentImage();
  });

  qualityRange.addEventListener("input", () => {
    qualityValue.textContent = `${Math.round(parseFloat(qualityRange.value) * 100)}%`;
  });

  qualityRange.addEventListener("change", () => {
    if (sourceImage) convertCurrentImage();
  });

  fillWhiteBg.addEventListener("change", () => {
    if (sourceImage) convertCurrentImage();
  });

  outputName.addEventListener("input", () => {
    if (!sourceFile) return;
    const ext = MIME_TO_EXT[targetFormat.value] || ".png";
    const baseName = sanitizeBaseName(outputName.value || stripExtension(sourceFile.name));
    downloadBtn.download = `${baseName}${ext}`;
  });

  convertBtn.addEventListener("click", convertCurrentImage);

  window.addEventListener("beforeunload", () => {
    if (sourceObjectUrl) URL.revokeObjectURL(sourceObjectUrl);
    if (convertedObjectUrl) URL.revokeObjectURL(convertedObjectUrl);
  });

  syncFormatUi();
})();